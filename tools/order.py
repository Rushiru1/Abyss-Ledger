"""The build order of src/*.js. Later files can use everything declared by earlier ones (one shared script scope)."""
FILES = ['01_core.js', '02_skills.js', '03_tree.js', '04_world.js', '05_sprites.js', '05c_anime.js', '05d_coins.js',
         '05e_buildings.js', '05f_models3d.js', '05g_props3d.js', '05h_objs3d.js', '05b_icons.js', '06_render.js',
         '06b_biomeart.js', '06c_terrain.js', '07_game.js', '07b_combat.js', '07d_enemies.js', '07c_world_objs.js',
         '07e_village.js', '07f_camp.js', '07g_river.js', '08_ui.js', '08b_panels.js', '08c_village_ui.js',
         '09a_audio.js', '09c_music.js', '09b_audiohooks.js', '09_boot.js']
