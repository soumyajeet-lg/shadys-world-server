Config = {}

-- Transfers (same limits as the bank / ATM UI)
Config.maxTransfer = 10000000

-- Fines
Config.maxFine = 100000              -- highest single fine (matches qbx_police maxFine)
Config.fineReasonMax = 150           -- characters
Config.fineNotesMax = 255            -- characters
Config.defaultSociety = 'police'     -- account that receives fine money when the officer's job has no bank account
Config.leoJobTypes = { leo = true }  -- job.type values allowed to issue fines (police, bcso, sasp use 'leo')

-- How many transactions per account are sent to the phone
Config.phoneHistory = 100
