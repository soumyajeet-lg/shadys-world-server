-- npwd_bank: phone Bank app backend.
-- Account data, access rules and transfers come from Renewed-Banking (same validated code path as the bank UI).
-- Fines are a small new system stored in `phone_fines`.

local Bank = exports['Renewed-Banking']
local busy = {}            -- [source] = true while a money action runs (one at a time per player)

---------------------------------------------------------------------
-- Database
---------------------------------------------------------------------
CreateThread(function()
    MySQL.query.await([[
        CREATE TABLE IF NOT EXISTS `phone_fines` (
          `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
          `citizenid` VARCHAR(50) NOT NULL,
          `amount` INT UNSIGNED NOT NULL,
          `reason` VARCHAR(150) NOT NULL,
          `notes` VARCHAR(255) NULL DEFAULT NULL,
          `officer_name` VARCHAR(100) NOT NULL,
          `officer_cid` VARCHAR(50) NOT NULL,
          `society` VARCHAR(50) NOT NULL DEFAULT 'police',
          `status` ENUM('unpaid','paid','cancelled') NOT NULL DEFAULT 'unpaid',
          `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          `paid_at` TIMESTAMP NULL DEFAULT NULL,
          PRIMARY KEY (`id`),
          KEY `idx_citizen` (`citizenid`, `status`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ]])
end)

---------------------------------------------------------------------
-- Helpers
---------------------------------------------------------------------
local function getPlayer(src)
    return exports.qbx_core:GetPlayer(src)
end

local function charName(player)
    local c = player.PlayerData.charinfo or {}
    return (('%s %s'):format(c.firstname or '', c.lastname or ''):gsub('^%s+', ''):gsub('%s+$', ''))
end

local function cleanText(str, max)
    if type(str) ~= 'string' then return '' end
    str = str:gsub('[%z\1-\31\127]', ' '):gsub('%s%s+', ' '):gsub('^%s+', ''):gsub('%s+$', '')
    if utf8.len(str) and utf8.len(str) > max then
        str = str:sub(1, utf8.offset(str, max + 1) - 1)
    end
    return str
end

local function societyLabel(society)
    local jobs = exports.qbx_core:GetJobs()
    if jobs[society] then return jobs[society].label end
    local gangs = exports.qbx_core:GetGangs()
    if gangs[society] then return gangs[society].label end
    return society
end

local function withLock(src, fn)
    if busy[src] then return { ok = false, error = 'Please wait - your last action is still processing.' } end
    busy[src] = true
    local ok, result = pcall(fn)
    busy[src] = nil
    if not ok then
        print(('[npwd_bank] error for %s: %s'):format(src, result))
        return { ok = false, error = 'Something went wrong. Try again.' }
    end
    return result
end

AddEventHandler('playerDropped', function() busy[source] = nil end)

local function trimAccounts(accounts)
    if type(accounts) ~= 'table' then return {} end
    local out = {}
    for i, acc in ipairs(accounts) do
        local copy = {}
        for k, v in pairs(acc) do
            if k ~= 'auth' and k ~= 'transactions' then copy[k] = v end
        end
        local list, trimmed = acc.transactions or {}, {}
        for n = 1, math.min(#list, Config.phoneHistory) do trimmed[n] = list[n] end
        copy.transactions = trimmed
        out[i] = copy
    end
    return out
end

local function unpaidCount(cid)
    return MySQL.scalar.await("SELECT COUNT(*) FROM `phone_fines` WHERE `citizenid` = ? AND `status` = 'unpaid'", { cid }) or 0
end

local function getFines(cid)
    local rows = MySQL.query.await([[
        SELECT `id`, `amount`, `reason`, `notes`, `officer_name`, `society`, `status`,
               UNIX_TIMESTAMP(`created_at`) AS `created`, UNIX_TIMESTAMP(`paid_at`) AS `paid`
        FROM `phone_fines` WHERE `citizenid` = ?
        ORDER BY (`status` = 'unpaid') DESC, `id` DESC LIMIT 50
    ]], { cid }) or {}
    local out = {}
    for i, r in ipairs(rows) do
        out[i] = {
            id = r.id, amount = r.amount, reason = r.reason, notes = r.notes or '',
            officer = r.officer_name, society = r.society, status = r.status,
            created = math.floor(tonumber(r.created) or 0), paid = r.paid and math.floor(tonumber(r.paid)) or nil,
        }
    end
    return out
end

---------------------------------------------------------------------
-- Overview / accounts
---------------------------------------------------------------------
lib.callback.register('npwd_bank:server:getOverview', function(src)
    local player = getPlayer(src)
    if not player then return { ok = false, error = 'Character not loaded.' } end
    local accounts = Bank:getPlayerBankData(src)
    if not accounts then return { ok = false, error = 'The bank is unavailable right now.' } end
    return {
        ok = true,
        accounts = trimAccounts(accounts),
        unpaidFines = unpaidCount(player.PlayerData.citizenid),
    }
end)

---------------------------------------------------------------------
-- Transfers (Renewed-Banking does the final validation + money movement)
---------------------------------------------------------------------
lib.callback.register('npwd_bank:server:transfer', function(src, data)
    return withLock(src, function()
        local player = getPlayer(src)
        if not player or type(data) ~= 'table' then return { ok = false, error = 'Something went wrong.' } end

        local amount = tonumber(data.amount)
        if not amount or amount ~= amount or amount < 1 or amount > Config.maxTransfer or math.floor(amount) ~= amount then
            return { ok = false, error = 'Enter a whole amount between $1 and $10,000,000.' }
        end
        local from = type(data.fromAccount) == 'string' and data.fromAccount or nil
        local to = cleanText(data.stateid, 50)
        if not from or to == '' then return { ok = false, error = 'Choose an account and a recipient.' } end
        if to:lower() == from:lower() then return { ok = false, error = "You can't send money to the same account." } end

        -- friendly pre-checks (Renewed-Banking re-checks everything)
        local accounts = Bank:getPlayerBankData(src) or {}
        local fromAcc
        for _, acc in ipairs(accounts) do if acc.id == from then fromAcc = acc break end end
        if not fromAcc then return { ok = false, error = "You don't have access to that account." } end
        if fromAcc.frozen == true or fromAcc.frozen == 1 then return { ok = false, error = 'This account is frozen.' } end
        if (tonumber(fromAcc.amount) or 0) < amount then return { ok = false, error = 'Not enough money in this account.' } end

        local isBusiness = Bank:isBusinessAccount(to)
        if isBusiness then
            if Bank:isAccountFrozen(to) then return { ok = false, error = 'The receiving account is frozen.' } end
        else
            local target = exports.qbx_core:GetPlayerByCitizenId(to:upper())
            if not target then
                return { ok = false, error = 'No one with that State ID is in the city right now.' }
            end
            to = target.PlayerData.citizenid
            if to == player.PlayerData.citizenid and from == to then
                return { ok = false, error = "You can't send money to yourself." }
            end
        end

        local result = Bank:phoneTransfer(src, {
            fromAccount = from,
            stateid = to,
            amount = amount,
            comment = cleanText(data.comment, 60),
        })
        if type(result) ~= 'table' or not result[1] then
            return { ok = false, error = 'The transfer was declined. Check the balance and try again.' }
        end

        local reference
        for _, acc in ipairs(result) do
            if acc.id == from and acc.transactions and acc.transactions[1] then
                reference = acc.transactions[1].trans_id
                break
            end
        end

        -- let an online receiver's open Bank app refresh
        if not isBusiness then
            local target = exports.qbx_core:GetPlayerByCitizenId(to)
            if target then TriggerClientEvent('npwd_bank:client:refresh', target.PlayerData.source) end
        end

        return { ok = true, accounts = trimAccounts(result), reference = reference }
    end)
end)

---------------------------------------------------------------------
-- Fines
---------------------------------------------------------------------

---Create an unpaid fine. Used by qbx_police (/fine). Returns the fine id or nil, errorMessage.
---@param targetSrc number player receiving the fine
---@param officerSrc number officer issuing it (must be an on-duty LEO)
---@param amount number whole dollars, 1..Config.maxFine
---@param reason string law violated
---@param notes? string officer notes
local function CreateFine(targetSrc, officerSrc, amount, reason, notes)
    local officer = getPlayer(officerSrc)
    local target = getPlayer(targetSrc)
    if not officer or not target then return nil, 'Player not found.' end

    local job = officer.PlayerData.job or {}
    if not Config.leoJobTypes[job.type] or not job.onduty then return nil, 'Only on-duty police can issue fines.' end

    amount = tonumber(amount)
    if not amount or amount ~= amount or amount < 1 or amount > Config.maxFine or math.floor(amount) ~= amount then
        return nil, ('Fine must be a whole amount between $1 and $%d.'):format(Config.maxFine)
    end

    reason = cleanText(reason, Config.fineReasonMax)
    if reason == '' then return nil, 'A reason is required.' end
    notes = cleanText(notes, Config.fineNotesMax)

    local society = Bank:isBusinessAccount(job.name) and job.name or Config.defaultSociety
    local officerName = charName(officer)
    local callsign = officer.PlayerData.metadata and officer.PlayerData.metadata.callsign
    if callsign and callsign ~= '' and callsign ~= 'NO CALLSIGN' then
        officerName = ('%s (%s)'):format(officerName, callsign)
    end

    local id = MySQL.insert.await(
        'INSERT INTO `phone_fines` (`citizenid`, `amount`, `reason`, `notes`, `officer_name`, `officer_cid`, `society`) VALUES (?, ?, ?, ?, ?, ?, ?)',
        { target.PlayerData.citizenid, amount, reason, notes ~= '' and notes or nil, officerName, officer.PlayerData.citizenid, society })
    if not id then return nil, 'Could not save the fine.' end

    TriggerClientEvent('npwd_bank:client:newFine', targetSrc, { id = id, amount = amount, reason = reason })
    print(('[npwd_bank] fine #%d $%d issued to %s by %s: %s'):format(id, amount, target.PlayerData.citizenid, officer.PlayerData.citizenid, reason))
    return id
end
exports('CreateFine', CreateFine)

lib.callback.register('npwd_bank:server:getFines', function(src)
    local player = getPlayer(src)
    if not player then return { ok = false, error = 'Character not loaded.' } end
    return { ok = true, fines = getFines(player.PlayerData.citizenid) }
end)

lib.callback.register('npwd_bank:server:payFine', function(src, data)
    return withLock(src, function()
        local player = getPlayer(src)
        local id = tonumber(type(data) == 'table' and data.id)
        if not player or not id then return { ok = false, error = 'Fine not found.' } end
        id = math.floor(id)
        local cid = player.PlayerData.citizenid

        local fine = MySQL.single.await(
            "SELECT `id`, `amount`, `reason`, `society` FROM `phone_fines` WHERE `id` = ? AND `citizenid` = ? AND `status` = 'unpaid'",
            { id, cid })
        if not fine then return { ok = false, error = 'This fine is already paid or no longer exists.' } end

        if (player.PlayerData.money.bank or 0) < fine.amount then
            return { ok = false, error = 'Not enough money in your personal account.' }
        end

        -- claim the fine first (atomic) so it can never be paid twice
        local claimed = MySQL.update.await(
            "UPDATE `phone_fines` SET `status` = 'paid', `paid_at` = NOW() WHERE `id` = ? AND `citizenid` = ? AND `status` = 'unpaid'",
            { id, cid })
        if claimed ~= 1 then return { ok = false, error = 'This fine is already paid.' } end

        if not player.Functions.RemoveMoney('bank', fine.amount, ('fine-%d'):format(id)) then
            MySQL.update.await("UPDATE `phone_fines` SET `status` = 'unpaid', `paid_at` = NULL WHERE `id` = ?", { id })
            return { ok = false, error = 'Not enough money in your personal account.' }
        end

        local society = fine.society
        if not Bank:addAccountMoney(society, fine.amount) then
            society = Config.defaultSociety
            Bank:addAccountMoney(society, fine.amount)
        end

        local label = societyLabel(society)
        local message = ('Fine #%d: %s'):format(id, fine.reason)
        local title = ('Personal Account / %s'):format(cid)
        local tx = Bank:handleTransaction(cid, title, fine.amount, message, charName(player), label, 'withdraw')
        Bank:handleTransaction(society, title, fine.amount, message, charName(player), label, 'deposit', tx and tx.trans_id or nil)

        print(('[npwd_bank] fine #%d $%d paid by %s -> %s'):format(id, fine.amount, cid, society))
        return {
            ok = true,
            fines = getFines(cid),
            unpaidFines = unpaidCount(cid),
            accounts = trimAccounts(Bank:getPlayerBankData(src) or {}),
        }
    end)
end)
