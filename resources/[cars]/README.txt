CUSTOM CARS FOLDER
==================
Everything in this folder is started by "ensure [cars]" in server.cfg.
The "_template" folder is ignored by FiveM (it has no fxmanifest.lua).

HOW TO ADD A CAR
----------------
1. Copy "_template" and rename the copy to the car's spawn name, e.g. "m5cs".
   (The spawn name is <modelName> inside the car's vehicles.meta.)

2. Put the files in:
     m5cs/stream/  -> .yft and .ytd files
     m5cs/data/    -> .meta files
   Delete the placeholder .txt files.

3. Rename "fxmanifest.lua.example" to "fxmanifest.lua".
   Remove lines for any .meta file the car doesn't have.

4. Register the car in:
     resources/[qbx]/qbx_core/shared/vehicles.lua

     m5cs = {
         name = 'M5 CS',
         brand = 'BMW',
         model = 'm5cs',
         price = 250000,
         category = 'sports',
         type = 'automobile',
         hash = `m5cs`,
     },

5. Restart the server, then in-game (as admin):  /car m5cs

If the car came already packed for FiveM (has its own fxmanifest.lua),
just drop its folder in here and do step 4.

TIPS
----
- No spaces or capital letters in folder names.
- Keep .ytd files small (< 16 MB) to avoid texture loss / lag.
- Watch the server console for "oversized asset" warnings.
