// The motion test page. It runs the game that lies in GAME, one folder up (index.wasm.gz, index.pck.gz, packs/): the same
// engine, scripts, bodies and moves, so it shows what the game shows, today's and the next build's. The page only puts its
// own scene in the place of the game's first one (`withLab`), draws the controls and talks to that scene (lab.gd).
{
const SCENE = "extends Node3D\n## The motion test page's stage (tools/godot/anim-lab): one heroine as a duel shows her, on a plain round floor. Nothing of\n## the look is made here: the body, its springs, foot lock and face are DuelBody's, the weapon WeaponRig's, the smears\n## SwingTrail's, and the moves with their rates, contacts and distances come from the same kits the planner reads\n## (DuelCast.hero_kit and armed). The page (lab.js) sends what to show as JSON through `aaLab.set`, and is told of it through\n## `aaPage`. Moves are found in the packs; the page only puts words to them.\n\n## The clock the body's springs and face read. A plan's player that never ends.\nclass Clock extends DuelPlan.Player:\n\tvar now := 0.0\n\n\tfunc time() -> float:\n\t\treturn now\n\n\tfunc done() -> bool:\n\t\treturn false\n\n\n## What a heroine's own arrival (the game's duel/arrivals.gd and her file in duel/arrive/) asks of the duel it runs in: here the\n## page's one body, the fight's own particles, and nothing that sounds. So the tiger, the smoke, the bats and the copies are the game's.\nclass Show extends Node3D:\n\tconst SHADOW_SPREAD := Vector2(1.15, 1.5)\n\t## The picture's camera, for the particles.\n\tvar camera: Camera3D\n\tvar _bodies: Array = []\n\tvar _log := BattleLog.new()\n\tvar _player: Clock\n\tvar _cast: DuelCast\n\tvar _toon: Toon\n\tvar _shadows: Array[MeshInstance3D] = []\n\tvar _shadow_of: Array[Dictionary] = [{\"sx\": 0.9, \"sz\": 0.55}, {\"sx\": 0.9, \"sz\": 0.55}]\n\tvar _units_root: Node3D = self\n\tvar _line_up := {\"pitch\": PITCH}\n\tvar _director: FeelDirector\n\tvar _audio := Mute.new()\n\tvar _ring := Night.new()\n\t## What an arrival does to the fight's camera, as a share: the page's fight view takes it over (_aim).\n\tvar _camera := Camera3D.new()\n\tvar shake := Vector2.ZERO\n\n\tfunc _init(real: Camera3D, toon: Toon, shadows: Array[MeshInstance3D]) -> void:\n\t\tcamera = real\n\t\t_toon = toon\n\t\t_shadows = shadows\n\t\t_director = FeelDirector.new(self)\n\t\t_ring.make(real)\n\n\tfunc _ready() -> void:\n\t\tadd_child(_director)\n\t\tadd_child(_camera)\n\t\t_frustum()\n\n\tfunc _reframe() -> void:\n\t\t_frustum()\n\n\tfunc _frustum() -> void:\n\t\t_camera.size = 1.0\n\t\t_camera.position = Vector3.ZERO\n\n\tfunc pixels_per_unit() -> float:\n\t\treturn stage_size().y / maxf(0.01, camera.size)\n\n\tfunc stage_size() -> Vector2:\n\t\treturn Vector2(get_window().size) / UiScreen.device_ratio()\n\n\tfunc pitch() -> float:\n\t\treturn deg_to_rad(PITCH)\n\n\tfunc set_shake(x: float, y: float) -> void:\n\t\tshake = Vector2(x, y)\n\n\n## The page has no sound.\nclass Mute:\n\tvar _wall := 0.0\n\n\tfunc _ensure(_key: String) -> void:\n\t\tpass\n\n\tfunc _fire(_cue: Dictionary, _at: float) -> void:\n\t\tpass\n\n\n## The dark behind an arrival (RingShow.night and nightfall), before the page's sky.\nclass Night:\n\tvar much := 0.0\n\tvar _shade := MeshInstance3D.new()\n\tvar _camera: Camera3D\n\n\tfunc make(camera: Camera3D) -> void:\n\t\t_camera = camera\n\t\t_shade.mesh = QuadMesh.new()\n\t\tvar look := ShaderMaterial.new()\n\t\tlook.shader = preload(\"res://duel/ring_show.gdshader\")\n\t\tlook.render_priority = -50\n\t\t_shade.material_override = look\n\t\t_shade.extra_cull_margin = 16384.0\n\t\t_shade.visible = false\n\t\tcamera.add_child(_shade)\n\n\tfunc night() -> MeshInstance3D:\n\t\treturn _shade\n\n\tfunc nightfall(k: float) -> void:\n\t\tmuch = k\n\t\tvar look := _shade.material_override as ShaderMaterial\n\t\tlook.set_shader_parameter(\"much\", k)\n\t\tlook.set_shader_parameter(\"light\", Vector2(0.5, -0.6))\n\n\t## The page's camera has its size only after the arrival's step.\n\tfunc fit(aspect: float) -> void:\n\t\t(_shade.material_override as ShaderMaterial).set_shader_parameter(\"aspect\", aspect)\n\t\t_shade.position = Vector3(0.0, 0.0, 4.0 - _camera.far)\n\t\t_shade.scale = Vector3(_camera.size * maxf(1.0, aspect) * 1.3, _camera.size * 1.3, 1.0)\n\n\nconst SLICE := 1.0 / 60.0\n## A frame shown by itself is played into for this long, so hair, cloth and feet are where a fight has them.\nconst SETTLE := 0.5\n## How long the end of a move stands before it plays again.\nconst REST := 0.45\nconst REST_FALL := 1.0\nconst REST_ARRIVAL := 0.9\n## Of a build that has them (28 December).\nconst ARRIVALS := \"res://duel/arrivals.gd\"\nconst DISTANCE := 40.0\n## A duel's camera: its tilt, the world height the whole screen shows, and its line in CSS px of a 400 px high screen.\nconst PITCH := 10.0\nconst FIGHT_HEIGHT := 4.2\nconst LINE := 0.96\nconst FLOOR := \"\"\"shader_type spatial;\nrender_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled;\n#include \"res://render/color.gdshaderinc\"\nuniform vec2 centre;\nuniform vec3 paint = vec3(0.82, 0.80, 0.76);\nuniform vec3 ink = vec3(0.60, 0.585, 0.56);\nuniform float night = 0.0;\nvarying vec3 at;\nvoid vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }\nvoid fragment() {\n\tvec2 g = abs(fract(at.xz * 2.0 - 0.5) - 0.5) / max(fwidth(at.xz * 2.0), vec2(1e-4));\n\tfloat l = 1.0 - clamp(min(g.x, g.y) - 0.3, 0.0, 1.0);\n\tALBEDO = albedo_srgb(mix(mix(paint, ink, l * 0.7), vec3(0.078, 0.094, 0.227), night * 0.66));\n\tALPHA = 1.0 - smoothstep(2.3, 2.9, distance(at.xz, centre));\n}\"\"\"\n\nvar _catalog: HeroCatalog\nvar _names := {}\nvar _guards := {}\nvar _toon := Toon.new()\nvar _camera: Camera3D\nvar _sky: MeshInstance3D\nvar _floor: MeshInstance3D\nvar _floor_paint := ShaderMaterial.new()\nvar _shadows: Array[MeshInstance3D] = []\n## In the game her weapon is not in her hand yet, or no more, when these play.\nconst EMPTY_HANDS: Array[String] = [\"arrival\", \"entrance\", \"Greet\", \"Hail\"]\nvar _rig: WeaponRig\n## The bodies the weapons were last given to.\nvar _rigged: Array = []\nvar _trail := SwingTrail.new()\n## How many words the game's show_swings takes: builds before feel.smears draw their ribbons without the weapons.\nvar _swing_words: int = _trail.get_method_list().filter(func(m: Dictionary) -> bool: return m[\"name\"] == \"show_swings\")[0][\"args\"].size()\nvar _bones := MeshInstance3D.new()\nvar _bone_mesh := ImmediateMesh.new()\n\n## The heroines' own arrivals, and the stage the one on show plays on (null: a build without them).\nvar _arrivals: RefCounted\nvar _show: Show\n## How far the arrival on show is, seconds.\nvar _arrived := 0.0\n\nvar _hero: HeroCatalog.Hero\nvar _kit: DuelCast.Kit\nvar _body: DuelBody\nvar _foe: DuelBody\nvar _clock: Clock\nvar _moves: Array[Dictionary] = []\nvar _move := {}\nvar _rate := 1.0\nvar _weapon := \"\"\nvar _wanted := {}\nvar _busy := false\n\nvar _play := true\nvar _speed := 1.0\nvar _loop := true\nvar _with_foe := false\nvar _show_bones := false\nvar _view := \"side\"\nvar _yaw := 0.0\nvar _pitch := PITCH\nvar _zoom := 1.0\nvar _stopped := 0.0\nvar _pending_hit := false\nvar _reacts_at := INF\n## A weapon is still to fall from a hand that a knock-out opens.\nvar _drops := false\nvar _told := [-1, false]\nvar _middle := 0.0\nvar _wide := 0.0\n## The shorter side of the page, CSS px: a fight fills it.\nvar _screen := 400.0\nvar _page: JavaScriptObject\nvar _set: JavaScriptObject\n\n\nfunc _ready() -> void:\n\tOS.low_processor_usage_mode = true\n\tget_viewport().msaa_3d = Viewport.MSAA_4X\n\t_catalog = HeroCatalog.load_default()\n\tif not _catalog.error.is_empty():\n\t\t_fail(_catalog.error)\n\t\treturn\n\tvar table: Variant = DuelCast.load_guard_keys()\n\tif table is String:\n\t\t_fail(table)\n\t\treturn\n\t_guards = table[\"bodies\"]\n\t_names = JSON.parse_string(FileAccess.get_file_as_string(\"res://assets/shell/heroes.json\"))\n\tShellTexts.load_all()\n\tShellTexts.use(\"vi\")\n\t_stage()\n\tvar warm := ShaderWarm.new()\n\tadd_child(warm)\n\tawait warm.warmed\n\t_camera.make_current()\n\t_page = JavaScriptBridge.get_interface(\"aaPage\")\n\t_set = JavaScriptBridge.create_callback(func(args: Array) -> void: _take(JSON.parse_string(str(args[0]))))\n\tJavaScriptBridge.get_interface(\"window\").aaLabSet = _set\n\tvar heroes := []\n\tfor hero in _catalog.heroes:\n\t\theroes.append({\"id\": hero.id, \"name\": _names[\"bases\"].get(hero.id, {}).get(\"name\", hero.id)})\n\tvar weapons := []\n\tfor id: String in _catalog.weapon_sets:\n\t\tif not String(_catalog.weapon_sets[id]).is_empty():\n\t\t\tweapons.append({\"id\": id, \"name\": _text(\"weapon:\" + id)})\n\t_tell(\"ready\", {\"heroes\": heroes, \"weapons\": weapons})\n\n\nfunc _stage() -> void:\n\t_camera = Camera3D.new()\n\t_camera.projection = Camera3D.PROJECTION_ORTHOGONAL\n\t_camera.near = 0.1\n\t_camera.far = 2.0 * DISTANCE\n\tadd_child(_camera)\n\tvar sky := ShaderMaterial.new()\n\tsky.shader = preload(\"res://render/sky.gdshader\")\n\tvar quad := QuadMesh.new()\n\tquad.material = sky\n\t_sky = MeshInstance3D.new()\n\t_sky.mesh = quad\n\t_sky.position.z = 1.0 - _camera.far\n\t_camera.add_child(_sky)\n\tvar shader := Shader.new()\n\tshader.code = FLOOR\n\t_floor_paint.shader = shader\n\t_floor_paint.render_priority = -3\n\tvar plane := PlaneMesh.new()\n\tplane.size = Vector2(6, 6)\n\tplane.material = _floor_paint\n\t_floor = MeshInstance3D.new()\n\t_floor.mesh = plane\n\tadd_child(_floor)\n\tvar shade := ShaderMaterial.new()\n\tshade.shader = preload(\"res://render/shadow.gdshader\")\n\tshade.render_priority = -2\n\tfor i in 2:\n\t\tvar spot := PlaneMesh.new()\n\t\tspot.size = Vector2.ONE\n\t\tspot.material = shade\n\t\tvar shadow := MeshInstance3D.new()\n\t\tshadow.mesh = spot\n\t\tshadow.scale = Vector3(0.9 * 1.15, 1.0, 0.55 * 1.5)\n\t\tshadow.visible = false\n\t\tadd_child(shadow)\n\t\t_shadows.append(shadow)\n\t_rig = WeaponRig.new(_toon)\n\tadd_child(_rig)\n\tadd_child(_trail)\n\tif ResourceLoader.exists(ARRIVALS):\n\t\t_show = Show.new(_camera, _toon, _shadows)\n\t\tadd_child(_show)\n\t\t_arrivals = (load(ARRIVALS) as GDScript).new(_show)\n\tvar paint := StandardMaterial3D.new()\n\tpaint.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED\n\tpaint.vertex_color_use_as_albedo = true\n\tpaint.no_depth_test = true\n\tpaint.render_priority = 20\n\tpaint.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA\n\tpaint.cull_mode = BaseMaterial3D.CULL_DISABLED\n\t_bones.mesh = _bone_mesh\n\t_bones.material_override = paint\n\t_bones.custom_aabb = AABB(Vector3(-50, -5, -50), Vector3(100, 20, 100))\n\tadd_child(_bones)\n\n\n## A name of the game's own table (\"skill:slam\", \"weapon:axe\"), or \"\".\nfunc _text(key: String) -> String:\n\tvar face: Variant = _names[\"names\"].get(key, {}).get(\"face\")\n\tif not face is String:\n\t\treturn \"\"\n\tvar word := ShellTexts.t(face + \"_name\")\n\treturn \"\" if word == face + \"_name\" else word\n\n\n# --- what the page asks for -------------------------------------------------------------------------------------------\n\nfunc _take(ask: Dictionary) -> void:\n\t_wanted.merge(ask, true)\n\tif not _busy:\n\t\t_busy = true\n\t\twhile not _wanted.is_empty():\n\t\t\tvar now := _wanted\n\t\t\t_wanted = {}\n\t\t\tawait _apply(now)\n\t\t_busy = false\n\n\nfunc _apply(ask: Dictionary) -> void:\n\t_play = ask.get(\"play\", _play)\n\t_speed = ask.get(\"speed\", _speed)\n\t_loop = ask.get(\"loop\", _loop)\n\t_view = ask.get(\"view\", _view)\n\t# (The page speaks in degrees.)\n\tif ask.has(\"yaw\"):\n\t\t_yaw = deg_to_rad(ask[\"yaw\"])\n\t_pitch = ask.get(\"pitch\", _pitch)\n\t_zoom = ask.get(\"zoom\", _zoom)\n\t_screen = ask.get(\"screen\", _screen)\n\tif ask.has(\"trail\"):\n\t\t_trail.set_meta(\"on\", ask[\"trail\"])\n\tif ask.has(\"floor\"):\n\t\t_floor.visible = ask[\"floor\"]\n\tvar again := false\n\tvar shown := _frame()\n\tif ask.has(\"springs\"):\n\t\tset_meta(\"springs\", ask[\"springs\"])\n\t\tagain = true\n\tif ask.has(\"bones\"):\n\t\t_show_bones = ask[\"bones\"]\n\t\tagain = true\n\tvar asked_hero := String(ask.get(\"hero\", _hero.id if _hero != null else \"\"))\n\tvar asked_weapon := String(ask.get(\"weapon\", _weapon))\n\tif not _catalog.weapon_sets.has(asked_weapon):\n\t\tasked_weapon = \"\"\n\tif _hero == null or asked_hero != _hero.id or asked_weapon != _weapon:\n\t\tif not await _dress(asked_hero, asked_weapon):\n\t\t\treturn\n\t\tagain = true\n\tif ask.has(\"move\") or _move.is_empty() or not _moves.has(_move):\n\t\tvar found := _moves.filter(func(m: Dictionary) -> bool: return m[\"id\"] == ask.get(\"move\", \"\"))\n\t\tvar next: Dictionary = found[0] if not found.is_empty() else _moves[0]\n\t\tif next != _move:\n\t\t\tagain = true\n\t\t\tshown = 0\n\t\t_move = next\n\tif ask.has(\"foe\") and ask[\"foe\"] != _with_foe:\n\t\t_with_foe = ask[\"foe\"]\n\t\tagain = true\n\tif _with_foe and _foe == null and _move[\"foe\"]:\n\t\t_foe = _load_body(\"illusion\")\n\t\tagain = true\n\tif _foe != null:\n\t\t_foe.visible = _foe_on()\n\tif again or ask.has(\"frame\"):\n\t\t_frame_stage()\n\t\t_seek(int(ask.get(\"frame\", shown)), again)\n\t_tell(\"shown\", {\"hero\": _hero.id, \"weapon\": _weapon, \"move\": _move[\"id\"], \"frame\": _frame()})\n\t_announce()\n\n\n## The heroine and her weapon: packs, bodies, the list of moves.\nfunc _dress(id: String, weapon: String) -> bool:\n\tvar hero := _catalog.find(id)\n\tif hero == null:\n\t\thero = _catalog.heroes[0]\n\tvar packs: Array[String] = []\n\tif MotionLibrary.weapons().has(weapon):\n\t\tpacks.append(HeroPacks.moves_pack(weapon))\n\t\t# A weapon's moves lie in its file for the first family and lean on it for every other one (motion.gd part_of).\n\t\tvar own := MotionLibrary.part_of(weapon, MotionLibrary._family_of.get(hero.id, MotionLibrary._first))\n\t\tif own != weapon:\n\t\t\tpacks.append(HeroPacks.moves_pack(own))\n\tvar scenes: Array[String] = [hero.scene_path]\n\tif _arrivals != null:\n\t\tscenes.append_array(_arrivals.needs(hero.id))\n\tvar error := await HeroPacks.ensure(scenes, not weapon.is_empty(), packs, false)\n\tif error.is_empty() and not weapon.is_empty():\n\t\terror = _rig.load_weapons([weapon])\n\tif not error.is_empty():\n\t\t_fail(error)\n\t\treturn false\n\thero.take_own()\n\t_leave_arrival()\n\t_move = {}\n\tif hero != _hero:\n\t\t_rig.attach([])\n\t\t_rigged = []\n\t\tfor body: DuelBody in [_body, _foe]:\n\t\t\tif body != null:\n\t\t\t\tbody.free()\n\t\t_body = null\n\t\t_foe = null\n\t\t_hero = hero\n\t\tMotionLibrary.keep([hero.id] as Array[String], MotionLibrary.weapons())\n\t_kit = DuelCast.hero_kit(hero, _catalog.battle, \"hero\", _guards)\n\t_weapon = weapon\n\tif _body == null:\n\t\t_body = _load_body(\"hero\")\n\t\tif _body == null:\n\t\t\t_fail(\"no body for %s\" % hero.id)\n\t\t\treturn false\n\t_moves = _list()\n\tvar shaded := false\n\tfor m in _body.materials:\n\t\tshaded = shaded or m.get_shader_parameter(\"shade_texture\") != null\n\t_tell(\"moves\", {\"hero\": hero.id, \"weapon\": weapon, \"new\": shaded, \"moves\": _moves.map(func(m: Dictionary) -> Dictionary:\n\t\tvar out := m.duplicate()\n\t\tfor key in [\"clip\", \"strike\", \"hurt\", \"copy\"]:\n\t\t\tout.erase(key)\n\t\treturn out)})\n\treturn true\n\n\nfunc _load_body(kind: String) -> DuelBody:\n\tvar kit := DuelCast.hero_kit(_hero, _catalog.battle, kind, _guards)\n\tvar body := DuelBody.load_unit(kit, _toon, DuelCast.Companions.load_default().illusion if kind == \"illusion\" else {})\n\tif body != null:\n\t\tadd_child(body)\n\t\tif kind == \"illusion\":\n\t\t\tbody.set_opacity(0.85)\n\t\telse:\n\t\t\tbody.skeleton.skeleton_updated.connect(_draw_bones)\n\treturn body\n\n\n# --- the moves she has ------------------------------------------------------------------------------------------------\n\nfunc _list() -> Array[Dictionary]:\n\tvar battle := _catalog.battle\n\tvar set_name: String = _catalog.weapon_sets.get(_weapon, \"\")\n\tvar kit := DuelCast.armed(_kit, battle, set_name, _guards)\n\tvar manner := MotionLibrary.manner(_hero, set_name)\n\tvar bare := MotionLibrary.manner(_hero)\n\tvar out: Array[Dictionary] = []\n\tvar seen := {}\n\tvar add := func(group: String, role: String, bc: HeroCatalog.BattleClip, more := {}) -> void:\n\t\tif bc == null or not _hero.clips.has(bc.clip):\n\t\t\treturn\n\t\tvar plays := MotionLibrary.own(manner, bare, bc.clip)\n\t\tif seen.has(plays):\n\t\t\treturn\n\t\tseen[plays] = true\n\t\tvar clip: HeroCatalog.Clip = _hero.clips[bc.clip]\n\t\tvar rate := bc.speed * battle.speed\n\t\tvar hits := []\n\t\tfor e in clip.events:\n\t\t\tif e.name == \"Event\" or e.name == \"Touch\":\n\t\t\t\thits.append({\"frame\": roundi(e.t * clip.fps()), \"main\": e.name == \"Event\"})\n\t\tvar m := {\"id\": plays, \"clip\": clip, \"group\": group, \"role\": role, \"rate\": rate, \"frames\": clip.frames, \"fps\": clip.fps() * rate, \"loop\": clip.loop, \"hits\": hits, \"name\": \"\", \"foe\": false, \"strike\": null, \"hurt\": null, \"copy\": false, \"last\": false}\n\t\tm.merge(more, true)\n\t\tout.append(m)\n\tvar of := func(name: String, speed: float) -> HeroCatalog.BattleClip:\n\t\tvar bc := HeroCatalog.BattleClip.new()\n\t\tbc.clip = name\n\t\tbc.speed = speed\n\t\treturn bc\n\tvar base := 1.0 / battle.speed\n\tvar blows: Array = []\n\tif set_name.is_empty():\n\t\tblows = _hero.style.motions if _hero.style != null and not _hero.style.motions.is_empty() else battle.motions\n\telse:\n\t\tblows = DuelCast.motions_with(_hero, battle, set_name)\n\tadd.call(\"guard\", \"idle\", kit.idle)\n\tfor m: HeroCatalog.Motion in blows:\n\t\tadd.call(\"guard\", \"after\", m.after_idle)\n\tif _hero.style != null and set_name.is_empty():\n\t\tadd.call(\"guard\", \"wait\", _hero.style.roles.get(\"wait\"))\n\tadd.call(\"guard\", \"wary\", kit.wary)\n\tif not set_name.is_empty():\n\t\tadd.call(\"guard\", \"draw\", kit.draw)\n\tvar comes := _arrival_of(_hero)\n\tif not comes.is_empty():\n\t\t# Counted on the arrival's own seconds, as her file (duel/arrive/) counts them: its clip begins somewhere in it.\n\t\tvar long := maxf(float(comes[\"seconds\"]), _arrivals.get_script().OPENING)\n\t\tadd.call(\"enter\", \"arrival\", of.call(comes[\"clip\"], base), {\"frames\": roundi(long * 60.0) + 1, \"fps\": 60.0, \"loop\": false, \"hits\": [], \"seconds\": long})\n\tadd.call(\"enter\", \"entrance\", battle.entrance)\n\tadd.call(\"in\", \"run\", kit.run)\n\tvar back := kit.back[0].clip.trim_suffix(\"Hop Back\") if not kit.back.is_empty() else \"\"\n\tadd.call(\"in\", \"Set Off\", of.call(back + \"Set Off\", DuelPlan.STEP_RATE))\n\tfor way in DuelPlan.WAYS:\n\t\tadd.call(\"in\", way[\"name\"], of.call(back + way[\"name\"], DuelPlan.STEP_RATE), {\"foe\": true})\n\tfor bc: HeroCatalog.BattleClip in kit.back:\n\t\tadd.call(\"in\", \"Hop Back\", bc, {\"foe\": true})\n\tfor name in [\"Step Back\", \"Turn Away\", \"Home\"]:\n\t\tadd.call(\"in\", name, of.call(back + name, DuelPlan.STEP_RATE))\n\tfor m: HeroCatalog.Motion in blows:\n\t\tif _hero.clips.has(m.attack.clip):\n\t\t\tadd.call(\"blow\", \"blow\", m.attack, {\"foe\": true, \"strike\": DuelCast.strike_of(_hero, m), \"hurt\": m.die if m.finisher else m.hurt, \"last\": m.finisher})\n\tfor id: String in battle.supers:\n\t\tvar s: HeroCatalog.SuperMotion = battle.supers[id]\n\t\tadd.call(\"heal\" if id == \"tonic\" else \"super\", \"super\", s.clip, {\"name\": _text(\"skill:\" + id), \"foe\": id != \"tonic\", \"distance\": s.distance if s.approach else 0.0, \"hurt\": s.hurt})\n\tadd.call(\"hurt\", \"block\", kit.block, {\"foe\": true})\n\tadd.call(\"hurt\", \"evade\", kit.evade, {\"foe\": true})\n\tadd.call(\"hurt\", \"Weave\", of.call(back + \"Weave\", battle.weave.speed if battle.weave != null else base), {\"foe\": true})\n\tadd.call(\"hurt\", \"Flinch\", battle.flinch, {\"foe\": true})\n\tvar speeds := {}\n\tfor m: HeroCatalog.Motion in battle.motions + blows:\n\t\tif m.hurt != null:\n\t\t\tspeeds[m.hurt.clip] = m.hurt.speed\n\tfor name: String in _hero.clips:\n\t\t# (Not the old ones she was imported with: they answer only the old blows.)\n\t\tif name.begins_with(\"Hurt \") and MotionLibrary.has(name):\n\t\t\tadd.call(\"hurt\", name, of.call(name, speeds.get(name, battle.hurt_clips[0].speed)), {\"foe\": true})\n\tif kit.daze != null:\n\t\tadd.call(\"hurt\", \"Stunned In\", kit.daze.into)\n\t\tadd.call(\"hurt\", \"Stunned\", kit.daze.loop)\n\t\tadd.call(\"hurt\", \"Stunned Out\", kit.daze.out)\n\tadd.call(\"hurt\", \"Netted\", battle.netted)\n\tif not set_name.is_empty():\n\t\tvar throws: Array = kit.throws if not kit.throws.is_empty() else [battle.throw]\n\t\tfor bc: HeroCatalog.BattleClip in throws:\n\t\t\tadd.call(\"heal\", \"throw\", bc, {\"foe\": true, \"copy\": set_name.begins_with(\"_throws\")})\n\tfor name: String in _hero.clips:\n\t\tif name.begins_with(\"KO \"):\n\t\t\tadd.call(\"fall\", name, of.call(name, battle.die.speed))\n\tadd.call(\"fall\", \"Get Up\", of.call(\"Get Up\", base))\n\tadd.call(\"win\", \"win\", kit.win)\n\tadd.call(\"win\", \"Greet\", of.call(bare + \"Greet\", base))\n\tadd.call(\"win\", \"Hail\", of.call(bare + \"Hail\", base))\n\treturn out\n\n\n# --- her own arrival --------------------------------------------------------------------------------------------------\n\n## What her file says of her arrival; {}: none, or this build has not its clip.\nfunc _arrival_of(hero: HeroCatalog.Hero) -> Dictionary:\n\tif _arrivals == null or not _arrivals.get_script().BOOK.has(hero.id):\n\t\treturn {}\n\tvar show: Dictionary = (_arrivals.get_script().BOOK[hero.id] as GDScript).get_script_constant_map().get(\"SHOW\", {})\n\treturn show if hero.clips.has(show.get(\"clip\", \"\")) else {}\n\n\nfunc _arriving() -> bool:\n\treturn _move.get(\"role\", \"\") == \"arrival\"\n\n\n## The arrival from its beginning, on the clock `_begin` made. Hers alone: Arrivals.prepare takes both sides of a fight, so what it\n## does for one side is done here.\nfunc _begin_arrival() -> void:\n\t_show._bodies = [_body]\n\t_show._player = _clock\n\t_show._cast = _clock.cast\n\tvar entrance := _catalog.battle.entrance\n\tfor m in _clock.movers:\n\t\tm.play(_hero.clips[entrance.clip if entrance != null else _kit.idle.clip], 1.0, 0.0)\n\t_show._log.fight_seed = 7\n\t_show._log.fighters.clear()\n\tfor u in 2:\n\t\tvar f := BattleLog.Fighter.new()\n\t\tf.hero = _hero.id\n\t\tf.team = u\n\t\tf.hp = 100\n\t\t_show._log.fighters.append(f)\n\t_show._director.attach([_body])\n\tvar game: GDScript = _arrivals.get_script()\n\tvar act: RefCounted = game.Act.new()\n\tact.body = _body\n\tact.duel = _show\n\tact.show = _arrival_of(_hero)\n\tact.own = (game.BOOK[_hero.id] as GDScript).new()\n\tact.clip = _hero.clips[act.show[\"clip\"]]\n\tif act.show.has(\"lead\"):\n\t\tact.lead = _hero.clips.get(act.show[\"lead\"][\"clip\"])\n\t\tact.lead_ends = float(act.show[\"lead\"][\"until\"])\n\tact.rng = FxRng.new(FxRng.seed_of(_show._log.fight_seed, 0, 700))\n\t_arrivals.length = _move[\"seconds\"]\n\tact.from = _arrivals.length - float(act.show[\"seconds\"])\n\tact.t0 = game.OPENING - _arrivals.length + act.from\n\t_arrivals._acts.clear()\n\t_arrivals._acts.append(act)\n\tif act.own.has_method(\"prepare\"):\n\t\tact.own.call(\"prepare\", act)\n\t# As RingShow._take has her.\n\t_body.mirrored = false\n\t_body._player = null\n\t_body.scale = Vector3.ONE * _kit.drawn\n\t_body.lock.reset()\n\t_body.lock.enabled = false\n\t_body.lock.active = false\n\t_trail.visible = false\n\t_shadows[1].visible = false\n\t_arrived = 0.0\n\t_arrivals.begin()\n\t_arrivals.step(0.0, 0.0)\n\n\nfunc _run_arrival(dt: float) -> void:\n\twhile dt > 1e-6 and _arrived < _move[\"seconds\"] - 1e-6:\n\t\tvar d := minf(minf(dt, SLICE), _move[\"seconds\"] - _arrived)\n\t\tdt -= d\n\t\t_arrived += d\n\t\t_arrivals.step(_arrived, d)\n\n\n## The fight would go on now: her opening clip plays out, and what is in the air comes down.\nfunc _after_arrival(since: float, dt: float) -> void:\n\tif _arrivals.running:\n\t\t_arrivals.clear()\n\tvar clip: HeroCatalog.Clip = _clock.movers[0].current().clip\n\tvar now: float = _arrivals.get_script().OPENING + since\n\t_body.pose([{\"clip\": clip, \"time\": minf(clip.seconds, now), \"weight\": 1.0}] as Array[Dictionary])\n\t_body.advance(dt)\n\t_show._director._apply_flash(now)\n\t_show._director._render(now, [null, null])\n\n\n## Nothing of an arrival is left on the stage or on her.\nfunc _leave_arrival() -> void:\n\tif _arrivals == null:\n\t\treturn\n\t_arrivals.clear()\n\t_show._director.attach([])\n\t_show.shake = Vector2.ZERO\n\t_show._frustum()\n\tfor shadow in _shadows:\n\t\tshadow.scale = Vector3(0.9 * 1.15, 1.0, 0.55 * 1.5)\n\tif _body != null:\n\t\t_body.set_flash(Color.WHITE, 0.0)\n\t\t_body.set_opacity(1.0)\n\t\t_body.visible = true\n\n\n# --- playing ----------------------------------------------------------------------------------------------------------\n\nfunc _foe_on() -> bool:\n\treturn _foe != null and _with_foe and _move.get(\"foe\", false)\n\n\nfunc _hit_at() -> float:\n\treturn maxf(0.0, (_move[\"clip\"] as HeroCatalog.Clip).first_event())\n\n\n## Where the foe stands: a blow's distance is from where it starts (Plan._close_in): its own way in comes off it.\nfunc _foe_x() -> float:\n\tvar clip: HeroCatalog.Clip = _move[\"clip\"]\n\tif _move[\"strike\"] != null:\n\t\treturn _move[\"strike\"].distance\n\tif _move[\"role\"] == \"throw\":\n\t\treturn 2.6\n\tif float(_move.get(\"distance\", 0.0)) > 0.0:\n\t\treturn _move[\"distance\"]\n\tif _move[\"group\"] == \"in\":\n\t\treturn 1.2 + maxf(0.0, Locomotion.travel_at(clip, clip.seconds))\n\treturn 1.3 if _move[\"group\"] == \"hurt\" else _catalog.battle.space\n\n\n## The room the move takes, for the camera: it stands still, as a fight's does, but for a run.\nfunc _frame_stage() -> void:\n\tif _arriving():\n\t\t_middle = -0.25\n\t\t_wide = 2.6\n\t\treturn\n\tvar clip: HeroCatalog.Clip = _move[\"clip\"]\n\tvar lo := 0.0\n\tvar hi := 0.0\n\tif not clip.loop:\n\t\tfor i in clip.frames:\n\t\t\tvar x := Locomotion.travel_at(clip, i / clip.fps())\n\t\t\tlo = minf(lo, x)\n\t\t\thi = maxf(hi, x)\n\tif _foe_on():\n\t\thi = maxf(hi, _foe_x())\n\tif _move[\"group\"] == \"fall\":\n\t\tlo -= 0.6\n\t_middle = (lo + hi) / 2.0\n\t_wide = hi - lo\n\n\nfunc _begin(from: float) -> void:\n\tvar clip: HeroCatalog.Clip = _move[\"clip\"]\n\t_rate = _move[\"rate\"]\n\tvar units: Array[DuelCast.Kit] = [_kit]\n\tvar bodies: Array = [_body]\n\t_leave_arrival()\n\tif _arriving():\n\t\tunits.append(_kit)\n\tif _foe_on():\n\t\tunits.append(_kit)\n\t\tbodies.append(_foe)\n\tvar cast := DuelCast.new()\n\tcast.units = units\n\tcast.battle = _catalog.battle\n\t_clock = Clock.new([] as Array[Dictionary], cast, \"planted\")\n\t_clock.now = from / _rate\n\tvar me := _clock.movers[0]\n\tme.x = Locomotion.travel_at(clip, from)\n\tme.play(clip, _rate, 0.0, from)\n\tif _arriving():\n\t\t_clock.movers[1].x = 2.45\n\telif bodies.size() > 1:\n\t\tvar foe := _clock.movers[1]\n\t\tfoe.x = _foe_x()\n\t\tfoe.facing = -1\n\t\tvar idle := _kit.idle\n\t\tfoe.play(_hero.clips[idle.clip], idle.speed * _catalog.battle.speed, 0.0)\n\t_pending_hit = clip.first_event() >= 0.0 and from < clip.first_event() - 1e-6\n\t_reacts_at = INF\n\t_drops = false\n\t_stopped = 0.0\n\t# (Attached again only for other bodies: each time makes the weapon anew.)\n\tif bodies == _rigged:\n\t\t_rig.reset()\n\telse:\n\t\t_rigged = bodies\n\t\t_rig.attach(bodies)\n\tvar held := not _weapon.is_empty()\n\tif held and _move[\"role\"] == \"draw\":\n\t\theld = not _pending_hit\n\tif _move[\"role\"] in EMPTY_HANDS:\n\t\theld = false\n\tif held:\n\t\t_rig.step({\"kind\": \"wield\", \"actor\": 0, \"weapon\": _weapon, \"t\": -10.0, \"cause\": \"hold\"})\n\t\t_drops = String(_move[\"role\"]).begins_with(\"KO \")\n\tfor body: DuelBody in bodies:\n\t\tif body.springs != null:\n\t\t\tbody.springs.active = get_meta(\"springs\", true)\n\t\tbody.reset_motion()\n\t_shadows[1].visible = bodies.size() > 1\n\t_look(bodies)\n\tif _arriving():\n\t\t_begin_arrival()\n\n\n## The face of a fight's moment like this one: a small battle log, read as any other.\nfunc _look(bodies: Array) -> void:\n\tif bodies.any(func(b: DuelBody) -> bool: return b.face == null):\n\t\treturn\n\tvar fight := BattleLog.new()\n\tfight.fight_seed = 7\n\tfor u in 2:\n\t\tvar f := BattleLog.Fighter.new()\n\t\tf.hero = _hero.id\n\t\tf.team = u\n\t\tf.hp = 100\n\t\tfight.fighters.append(f)\n\tvar steps: Array[Dictionary] = []\n\tvar at := _hit_at() / _rate\n\tvar event := {}\n\tmatch _move[\"group\"]:\n\t\t\"blow\":\n\t\t\tsteps.append({\"kind\": \"attack\", \"actor\": 0, \"t\": 0.0})\n\t\t\tevent = {\"kind\": \"swing\", \"actor\": 0, \"target\": 1, \"result\": {\"kind\": \"hit\", \"damage\": 20 if _move[\"last\"] else 10, \"hp\": 80}}\n\t\t\"super\":\n\t\t\tevent = {\"kind\": \"super\", \"actor\": 0, \"target\": 1}\n\t\t\"heal\":\n\t\t\tevent = {\"kind\": \"heal\", \"fighter\": 0, \"hp\": 100} if _move[\"role\"] != \"throw\" else {\"kind\": \"swing\", \"actor\": 0, \"target\": 1, \"result\": {\"kind\": \"hit\", \"damage\": 10, \"hp\": 90}}\n\t\t\"hurt\":\n\t\t\tvar how: String = {\"block\": \"block\", \"evade\": \"evade\", \"Weave\": \"evade\"}.get(_move[\"role\"], \"hit\")\n\t\t\tevent = {\"kind\": \"swing\", \"actor\": 1, \"target\": 0, \"result\": {\"kind\": how, \"damage\": 10, \"hp\": 90}}\n\t\t\tat = 0.12 if how != \"hit\" else 0.0\n\t\t\tif String(_move[\"role\"]).begins_with(\"Stunned\"):\n\t\t\t\tevent = {\"kind\": \"stun\", \"actor\": 1, \"target\": 0}\n\t\t\"fall\":\n\t\t\tevent = {\"kind\": \"ko\", \"fighter\": 0}\n\t\t\tat = 0.0\n\t\t\"win\":\n\t\t\tsteps.append({\"kind\": \"win\", \"actor\": 0, \"t\": 0.0})\n\t\t\tevent = {\"kind\": \"end\", \"winner\": 0}\n\t\t\tat = 0.0\n\tif not event.is_empty():\n\t\tfight.events.append(event)\n\t\tsteps.append({\"kind\": \"beat\", \"event\": 0, \"t\": at})\n\twhile bodies.size() < 2:\n\t\tbodies = bodies + [null]\n\tDuelFace.attach(bodies, fight, steps)\n\tfor u in 2:\n\t\tif bodies[u] != null and bodies[1 - u] != null:\n\t\t\tbodies[u].face._foes = [[0.0, bodies[1 - u]]]\n\n\n## Show frame `n` by itself: played into, so that what trails after her is where a fight has it.\n## `anew`: not from where it stands now.\nfunc _seek(n: int, anew := true) -> void:\n\tif _arriving():\n\t\tvar to: float = clampi(n, 0, _move[\"frames\"] - 1) / 60.0\n\t\t# It is played from its beginning, or on from here.\n\t\tif anew or to < _arrived - 1e-6 or not _arrivals.running:\n\t\t\t_begin(0.0)\n\t\t_stopped = 0.0\n\t\t_run_arrival(to - _arrived)\n\t\treturn\n\tvar clip: HeroCatalog.Clip = _move[\"clip\"]\n\tn = clampi(n, 0, clip.frames - 1)\n\tvar t := minf(n / clip.fps(), clip.seconds)\n\tif clip.loop:\n\t\t_begin(fposmod(t - SETTLE * _move[\"rate\"], clip.seconds))\n\t\t_run(SETTLE)\n\t\treturn\n\tvar from := maxf(0.0, t - SETTLE * _move[\"rate\"])\n\tif _pending_near(t):\n\t\tfrom = minf(from, maxf(0.0, _hit_at() - 0.05))\n\t# A fall lets the weapon go near its start: begun later, the weapon would be in the air too late.\n\tif not _weapon.is_empty() and String(_move[\"role\"]).begins_with(\"KO \"):\n\t\tfrom = 0.0\n\t_begin(from)\n\tif from >= t:\n\t\t_pose(0.0)\n\tvar left := 600\n\twhile _layer().time < t - 1e-5 and left > 0:\n\t\t_run(minf(SLICE, (t - _layer().time) / _rate))\n\t\tleft -= 1\n\n\n## Whether what the blow sets off (the foe's fall back, a weapon in the air) is still to be seen at clip second `t`.\nfunc _pending_near(t: float) -> bool:\n\treturn (_move[\"clip\"] as HeroCatalog.Clip).first_event() >= 0.0 and t >= _hit_at() and (_foe_on() or _move[\"role\"] == \"throw\")\n\n\nfunc _layer() -> Locomotion.Layer:\n\treturn _clock.movers[0].layers[0]\n\n\nfunc _frame() -> int:\n\tif _clock == null or _move.is_empty():\n\t\treturn 0\n\tif _arriving():\n\t\treturn clampi(floori(_arrived * 60.0 + 0.02), 0, _move[\"frames\"] - 1)\n\tvar clip: HeroCatalog.Clip = _move[\"clip\"]\n\treturn clampi(floori(_layer().time * clip.fps() + 0.02), 0, clip.frames - 1)\n\n\n## Play `dt` seconds of the fight.\nfunc _run(dt: float) -> void:\n\twhile dt > 1e-6:\n\t\tvar d := minf(dt, SLICE)\n\t\tvar me := _clock.movers[0]\n\t\tif _pending_hit and me.frozen <= 0.0:\n\t\t\tvar left := (_hit_at() - _layer().time) / _rate\n\t\t\tif left <= 1e-6:\n\t\t\t\t_land()\n\t\t\telif left < d:\n\t\t\t\td = left\n\t\t# As the plan lets it go (view.ko-drop).\n\t\tif _drops and _layer().time >= minf(DuelPlan.KO_DROP_AT, _layer().clip.seconds):\n\t\t\t_drops = false\n\t\t\t_rig.step({\"kind\": \"wield\", \"actor\": 0, \"weapon\": null, \"t\": _clock.now, \"cause\": \"fall\"})\n\t\tif _clock.now >= _reacts_at:\n\t\t\t_reacts_at = INF\n\t\t\t_react()\n\t\tdt -= d\n\t\t_clock.now += d\n\t\tfor m in _clock.movers:\n\t\t\tm.advance(d)\n\t\t_pose(d)\n\n\n## The moment the clip names: the blow meets, the weapon is in the hand or leaves it.\nfunc _land() -> void:\n\t_pending_hit = false\n\tif _move[\"role\"] == \"draw\":\n\t\t_rig.step({\"kind\": \"wield\", \"actor\": 0, \"weapon\": _weapon, \"t\": _clock.now, \"cause\": \"draw\"})\n\telif _move[\"role\"] == \"throw\":\n\t\tvar to := _foe_x() if _foe_on() else 2.6\n\t\tvar time := clampf((to - _clock.movers[0].x) / DuelPlan.FLY_SPEED, DuelPlan.FLY_MIN, DuelPlan.FLY_MAX)\n\t\t_rig.step({\"kind\": \"fly\", \"actor\": 0, \"target\": 1, \"weapon\": _weapon, \"t\": _clock.now, \"t1\": _clock.now + time, \"toX\": to - DuelPlan.FLY_STOP, \"toY\": _kit.chest, \"toZ\": 0.0, \"outcome\": \"hit\" if _foe_on() else \"evade\", \"copy\": _move[\"copy\"], \"leaves\": \"hand\", \"event\": 0})\n\t\tif not _move[\"copy\"]:\n\t\t\t_rig.step({\"kind\": \"wield\", \"actor\": 0, \"weapon\": null, \"t\": _clock.now, \"cause\": \"throw\"})\n\t\tif _foe_on():\n\t\t\t_reacts_at = _clock.now + time\n\telif _foe_on() and _move[\"group\"] in [\"blow\", \"super\"]:\n\t\t_react()\n\n\nfunc _react() -> void:\n\tvar hurt: HeroCatalog.BattleClip = _move[\"hurt\"]\n\tif hurt == null and _move[\"role\"] == \"throw\":\n\t\thurt = _catalog.battle.hurt_clips[0]\n\tif hurt == null or _clock.movers.size() < 2:\n\t\treturn\n\t_foe.reset_motion(true, false)\n\t_clock.movers[1].play(_hero.clips[hurt.clip], hurt.speed * _catalog.battle.speed, 0.0)\n\tif _move[\"role\"] != \"throw\":\n\t\tvar stop: Dictionary = FeelTable.row(\"ko\" if _move[\"last\"] else \"hit\")[\"stop\"]\n\t\tfor m in _clock.movers:\n\t\t\tm.freeze(stop[\"base\"])\n\n\n## Pose the bodies as duel.gd `_pose` does.\nfunc _pose(dt: float) -> void:\n\tvar bodies: Array = [_body]\n\tif _clock.movers.size() > 1:\n\t\tbodies.append(_foe)\n\tfor u in bodies.size():\n\t\tvar body: DuelBody = bodies[u]\n\t\tvar mover := _clock.movers[u]\n\t\tbody.follow(_clock)\n\t\tbody.mirrored = mover.facing < 0\n\t\tbody.pose(mover.view())\n\t\tbody.position = Vector3(mover.x, 0.0, mover.z)\n\t\tbody.set_yaw(0.0 if mover.facing > 0 else PI)\n\t\tbody.lock.active = true\n\t\tbody.lock.planted = body.planted(mover)\n\t\tbody.lock.longer = 0.0\n\t\tbody.lock.brace = 0.0\n\t\tbody.lock.root = body.global_position\n\t\tbody.lock.forward = Vector3(mover.facing, 0.0, 0.0)\n\t\tbody.lock.enabled = true\n\t\tbody.advance(dt)\n\t\tvar hips := body.hips_position()\n\t\t_shadows[u].position = Vector3(hips.x, 0.004, hips.z)\n\t_shadows[0].visible = true\n\t_rig.frame(_clock.now)\n\tif _trail.get_meta(\"on\", true):\n\t\t_trail.visible = true\n\t\t_trail.callv(\"show_swings\", [bodies, _clock.movers, _rig, _clock.now].slice(0, _swing_words))\n\telse:\n\t\t_trail.visible = false\n\n\nfunc _process(delta: float) -> void:\n\tif _clock == null or _move.is_empty() or _busy:\n\t\treturn\n\tif _play:\n\t\tvar clip: HeroCatalog.Clip = _move[\"clip\"]\n\t\tvar d := minf(delta, 0.05) * _speed\n\t\tvar over: bool = _arrived >= _move[\"seconds\"] - 1e-6 if _arriving() else not clip.loop and _layer().time >= clip.seconds - 1e-6\n\t\tif over:\n\t\t\t_stopped += minf(delta, 0.05)\n\t\t\tvar rest := REST_ARRIVAL if _arriving() else REST_FALL if _move[\"group\"] == \"fall\" else REST\n\t\t\tif _stopped >= rest:\n\t\t\t\tif _loop:\n\t\t\t\t\t_begin(0.0)\n\t\t\t\t\tif not _arriving():\n\t\t\t\t\t\t_pose(0.0)\n\t\t\t\telse:\n\t\t\t\t\t_play = false\n\t\t\telif _arriving():\n\t\t\t\t_after_arrival(_stopped, minf(delta, 0.05))\n\t\t\telse:\n\t\t\t\t_run(d)\n\t\telif _arriving():\n\t\t\t_run_arrival(d)\n\t\telse:\n\t\t\t_run(d)\n\t\t\tif clip.loop and _clock.movers[0].x > 400.0:\n\t\t\t\t_begin(_layer().time)\n\t_aim()\n\t_announce()\n\n\n## Tell the page the frame on screen, when it changed.\nfunc _announce() -> void:\n\tvar now := [_frame(), _play]\n\tif now == _told:\n\t\treturn\n\t_told = now\n\t_page.tick(now[0], now[1])\n\n\n# --- the camera -------------------------------------------------------------------------------------------------------\n\nfunc _aim() -> void:\n\tvar window := Vector2(get_window().size)\n\tvar aspect := window.x / maxf(1.0, window.y)\n\tvar dpr := UiScreen.device_ratio()\n\tvar clip: HeroCatalog.Clip = _move[\"clip\"]\n\tvar travels := clip.loop and clip.ground_speed > 0.0\n\tvar x := _clock.movers[0].x if travels else _middle\n\tvar tall := 2.9 if _arriving() else 2.45 if _weapon.is_empty() else 2.75\n\t# (An arrival has things on the floor all round her: the line of words at the foot of the picture stays under them.)\n\tvar at := Vector3(x, tall / 2.0 - (0.45 if _arriving() else 0.22), 0.0)\n\t# How wide the room looks from here: a row seen from its end is as narrow as one.\n\tvar height := maxf(tall, (_wide * absf(cos(_yaw)) + 1.5) / aspect)\n\tmatch _view:\n\t\t\"fight\":\n\t\t\theight = FIGHT_HEIGHT * (window.y / dpr) / _screen\n\t\t\tat.y = 1.05\n\t\t\tif _arriving():\n\t\t\t\t# The fight's camera goes nearer for them, and shakes.\n\t\t\t\theight *= _show._camera.size\n\t\t\t\tat += Vector3(_show.shake.x, _show.shake.y, 0.0)\n\t\t\"face\":\n\t\t\tvar head := _body.head_box()\n\t\t\tat = Vector3(head[\"x\"], head[\"y\"] - 0.02, head[\"z\"])\n\t\t\theight = maxf(0.62, 0.55 / aspect)\n\t\t\"hands\":\n\t\t\tvar hands := _spot([\"Wrist_L\", \"Wrist_R\"])\n\t\t\tat = hands[0]\n\t\t\theight = maxf(0.75, (hands[1] + 0.45) / minf(1.0, aspect))\n\t\t\"feet\":\n\t\t\tvar feet := _spot([_hero.legs[0].foot, _hero.legs[1].foot])\n\t\t\tat = feet[0] + Vector3(0.0, 0.12, 0.0)\n\t\t\theight = maxf(0.8, (feet[1] + 0.45) / minf(1.0, aspect))\n\theight /= _zoom\n\t_camera.size = height\n\t_camera.position = at + Vector3(sin(_yaw) * cos(_pitch_in()), sin(_pitch_in()), cos(_yaw) * cos(_pitch_in())) * DISTANCE\n\t_camera.look_at(at)\n\t(_sky.mesh as QuadMesh).size = Vector2(height * aspect, height) * 1.02\n\t_floor.position = Vector3(x, 0.0, 0.0)\n\t_floor_paint.set_shader_parameter(\"centre\", Vector2(x, 0.0))\n\tif _show != null:\n\t\t_show._ring.fit(aspect)\n\t\t_floor_paint.set_shader_parameter(\"night\", _show._ring.much)\n\t# The line as wide on her as a duel draws it; from near, a line grows slower than she does.\n\t_toon.outline.set_shader_parameter(\"width\", LINE / 400.0 * FIGHT_HEIGHT * minf(1.0, sqrt(height / 2.6)))\n\n\nfunc _pitch_in() -> float:\n\treturn deg_to_rad(_pitch)\n\n\n## The middle of these bones, and how far apart they are.\nfunc _spot(names: Array) -> Array:\n\tvar a := _body._bone_world(_body.skeleton.find_bone(names[0]))\n\tvar b := _body._bone_world(_body.skeleton.find_bone(names[1]))\n\treturn [(a + b) / 2.0, a.distance_to(b)]\n\n\n## The skeleton over the body: arms, legs, back and fingers, without the bones of hair and cloth.\nfunc _draw_bones() -> void:\n\t_bone_mesh.clear_surfaces()\n\tif not _show_bones or _body == null:\n\t\treturn\n\tvar sk := _body.skeleton\n\tvar world := sk.global_transform\n\tvar view := -_camera.global_basis.z\n\t_bone_mesh.surface_begin(Mesh.PRIMITIVE_TRIANGLES)\n\tfor bone in sk.get_bone_count():\n\t\tvar up := sk.get_bone_parent(bone)\n\t\tif up < 0 or not BodySprings._body_bone(sk.get_bone_name(bone)) or not BodySprings._body_bone(sk.get_bone_name(up)):\n\t\t\tcontinue\n\t\tvar a := world * sk.get_bone_global_pose(up).origin\n\t\tvar b := world * sk.get_bone_global_pose(bone).origin\n\t\tvar side := (b - a).cross(view).normalized() * minf(0.014, a.distance_to(b) * 0.12)\n\t\tvar name := sk.get_bone_name(bone)\n\t\tvar ink := Color(\"ff5a36\") if name.ends_with(\"_R\") else Color(\"1f7bff\") if name.ends_with(\"_L\") else Color(\"ffd21f\")\n\t\t_bone_mesh.surface_set_color(ink)\n\t\tvar knee := a.lerp(b, 0.15)\n\t\tfor p: Vector3 in [a, knee + side, knee - side, b, knee - side, knee + side]:\n\t\t\t_bone_mesh.surface_set_color(ink)\n\t\t\t_bone_mesh.surface_add_vertex(p)\n\t_bone_mesh.surface_end()\n\n\nfunc _tell(what: String, data: Dictionary) -> void:\n\t_page.told(what, JSON.stringify(data))\n\n\nfunc _fail(message: String) -> void:\n\tpush_error(\"anim lab: \" + message)\n\tif _page == null:\n\t\t_page = JavaScriptBridge.get_interface(\"aaPage\")\n\t_tell(\"failed\", {\"error\": message})\n";
// The folder of the game this copy of the page shows; set by build.mjs (`--game`), never by the address bar.
const GAME = "../auto-arena-dominus-godot/";
const NEW = new Set(["hikari","hitomi","kaiyo","kinu","matsuko","nishi","reiko","sumiko","umi","youta","yuuka"]);
const $ = (id) => document.getElementById(id);
const make = (tag, props = {}, ...kids) => {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...kids);
  return el;
};
const GROUPS = [["enter", "Ra sân", "Ra sân"], ["guard", "Thế thủ, chờ", "Thế thủ"], ["in", "Tiến vào, lùi ra", "Di chuyển"], ["blow", "Đòn đánh", "Đòn"], ["super", "Chiêu", "Chiêu"], ["hurt", "Trúng đòn, đỡ, né", "Trúng đòn"], ["heal", "Hồi máu, ném", "Hồi máu, ném"], ["fall", "Ngã, đứng dậy", "Ngã"], ["win", "Thắng", "Thắng"]];
// name: turned about her (degrees; 0 as a fight shows her), tilt
const VIEWS = { side: ["Ngang", 0, 10], slant: ["Chéo", 40, 10], front: ["Trước", 90, 6], back: ["Sau", -90, 6], face: ["Mặt", 55, 0], hands: ["Tay", 30, 8], feet: ["Chân", 20, 8], fight: ["Như trong trận", 0, 10] };
const SHOWS = { foe: "Có đối thủ", trail: "Vệt chém", springs: "Tóc váy chuyển động", bones: "Xương", floor: "Mặt đất" };
const KEEP = "aa-anim-lab:v1";
const s = { hero: "", weapon: "", move: "", frame: 0, play: true, loop: true, speed: 1, view: "side", yaw: 0, pitch: 10, zoom: 1, foe: false, trail: true, springs: true, bones: false, floor: true };
let heroes = [], weapons = [], moves = [], group = "", send = null, busy = true, foePick = {}, notes = [];
try { notes = JSON.parse(localStorage.getItem(KEEP)) || []; } catch { /* a browser that keeps nothing: the notes last as long as the page */ }

// ---- the game's files ----
const params = new URLSearchParams(location.search);
const ratio = Object.getOwnPropertyDescriptor(window, "devicePixelRatio");
// The game draws at most 3 pixels a CSS px.
Object.defineProperty(window, "devicePixelRatio", { configurable: true, get: () => Math.min(3, ratio.get.call(window)) });
const real = window.fetch.bind(window);
const here = location.href.replace(/[?#].*$/, "").replace(/[^/]*$/, "");
const wait = (ms) => new Promise((go) => setTimeout(go, ms));
let files = {};
/** The game's list of files with their hashes, from its service worker: the same addresses, so the browser's copies serve both. */
async function list() {
  const text = await (await real(`${GAME}sw.js`, { cache: "no-cache" })).text();
  for (const [, name, v] of text.matchAll(/"([^"?]+)\?v=([0-9a-f]+)"/g)) files[name.replace(/\.gz$/, "")] = `${GAME}${name}?v=${v}`;
  // A pack carries its hash in its name (packs/<id>.<hash>.pck.gz) since 28 December.
  for (const [, name, v] of text.matchAll(/"(packs\/[^"?]+)\.([0-9a-f]{8})\.pck\.gz"/g)) files[`${name}.pck`] = `${GAME}${name}.${v}.pck.gz`;
  if (!files["index.pck"] || !files["index.wasm"] || !files["index.js"]) throw new Error("không thấy bản game mà trang này cần");
}
/** The whole of a gzipped file, unpacked. One that breaks or goes silent goes on from the byte it had. */
async function take(url, step = () => {}) {
  const parts = [];
  let got = 0, total = 0;
  for (let miss = 0; ; ) {
    const stop = new AbortController();
    let timer = 0;
    const alive = () => { clearTimeout(timer); timer = setTimeout(() => stop.abort(), 12000); };
    try {
      alive();
      const r = await real(url, { signal: stop.signal, ...(got ? { headers: { Range: `bytes=${got}-` }, cache: "no-store" } : {}) });
      if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { fatal: r.status === 404 });
      let skip = r.status === 206 ? 0 : got;
      if (!got) total = Number(r.headers.get("content-length")) || 0;
      const reader = r.body.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        alive();
        const part = skip ? value.subarray(Math.min(skip, value.length)) : value;
        skip -= value.length - part.length;
        if (!part.length) continue;
        parts.push(part);
        got += part.length;
        miss = 0;
        step(got, total);
      }
      if (total && got < total) throw new Error("đứt giữa chừng");
      break;
    } catch (err) {
      if (err.fatal || ++miss > 6) throw err;
      await wait(500 * miss);
    } finally {
      clearTimeout(timer);
    }
  }
  const blob = new Blob(parts);
  // (A server may have unpacked it already.)
  const head = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
  return head[0] === 0x1f && head[1] === 0x8b ? new Response(blob.stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer() : blob.arrayBuffer();
}
/** The game's pack with this page's scene as its first one: the entry's script taken out, ours put at the end. */
function withLab(buffer) {
  const old = new Uint8Array(buffer), v = new DataView(buffer);
  if (v.getUint32(0, true) !== 0x43504447) throw new Error("index.pck không đúng dạng");
  const base = v.getUint32(20, true) & 2 ? Number(v.getBigUint64(24, true)) : 0;
  const dir = Number(v.getBigUint64(32, true));
  const text = new TextDecoder(), utf = new TextEncoder();
  const kept = [];
  let prefix = "";
  for (let i = 0, at = dir + 4; i < v.getUint32(dir, true); i++) {
    const size = 4 + v.getUint32(at, true) + 36;
    const name = text.decode(old.subarray(at + 4, at + size - 36)).replace(/\0+$/, "");
    if (name.startsWith("res://")) prefix = "res://";
    if (!/^(res:\/\/)?hub\.(gd|gdc|gd\.remap)$/.test(name)) kept.push(old.subarray(at, at + size));
    at += size;
  }
  const added = [["hub.gd", 'extends Node\n\n\nfunc _ready() -> void:\n\tvar lab: GDScript = load("res://anim_lab.gd")\n\tif lab == null or not lab.can_instantiate():\n\t\tJavaScriptBridge.get_interface("aaPage").told("unfit", "{}")\n\t\treturn\n\tadd_child(lab.new())\n'], ["anim_lab.gd", SCENE]].map(([name, code]) => [utf.encode(prefix + name), utf.encode(code)]);
  const pad = (n, to) => Math.ceil(n / to) * to;
  let size = pad(dir, 32);
  const put = added.map(([name, code]) => { const at = size; size = pad(size + code.length, 32); return [name, code, at]; });
  const entries = put.map(([name, code, at]) => {
    const long = pad(name.length, 4), e = new Uint8Array(4 + long + 36), d = new DataView(e.buffer);
    d.setUint32(0, long, true);
    e.set(name, 4);
    d.setBigUint64(4 + long, BigInt(at - base), true);
    d.setBigUint64(12 + long, BigInt(code.length), true);
    return e;
  });
  const all = [...kept, ...entries];
  const out = new Uint8Array(size + 4 + all.reduce((n, e) => n + e.length, 0));
  out.set(old.subarray(0, dir));
  for (const [, code, at] of put) out.set(code, at);
  const o = new DataView(out.buffer);
  o.setBigUint64(32, BigInt(size), true);
  o.setUint32(size, all.length, true);
  let at = size + 4;
  for (const e of all) { out.set(e, at); at += e.length; }
  return out.buffer;
}
const loads = {};
function progress(name, got, total) {
  loads[name] = [got, total];
  const all = Object.values(loads), sum = all.reduce((n, a) => n + a[1], 0);
  $("wait").querySelector("span").style.width = `${sum ? Math.min(100, (100 * all.reduce((n, a) => n + a[0], 0)) / sum) : 0}%`;
}
function waiting(words, over = false) {
  if (unfit && !words) return;
  $("wait").hidden = !words;
  $("wait").classList.toggle("over", over);
  if (words) $("wait").querySelector("b").textContent = words;
}
window.fetch = async (url, init) => {
  const full = new URL(url, here).href;
  const rel = full.startsWith(here) ? full.slice(here.length) : "";
  if (!rel.startsWith("packs/")) return real(url, init);
  if (!files[rel]) return new Response("", { status: 404 });
  // In one piece: Godot reads one piece of a body a frame.
  return new Response(await take(files[rel], (got, total) => progress(rel, got, total)), { headers: { "Content-Type": "application/octet-stream" } });
};
globalThis.aaNet = {
  async load(file, tracker, size, raw) {
    const stat = (tracker[file] = { total: size || 0, loaded: 0, done: false });
    const name = file.replace(/^.*\//, "");
    let body = await take(files[name] || file, (got, total) => { stat.loaded = got; progress(name, got, total); });
    if (name === "index.pck") body = withLab(body);
    stat.done = true;
    return raw ? new Response(body, { headers: { "Content-Type": name.endsWith(".wasm") ? "application/wasm" : "application/octet-stream" } }) : body;
  },
};

// ---- the canvas is as large as its place on the page ----
function fit() {
  const box = $("stage").getBoundingClientRect(), dpr = window.devicePixelRatio, c = $("canvas");
  const w = Math.max(2, Math.round(box.width * dpr)), h = Math.max(2, Math.round(box.height * dpr));
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  c.style.width = `${box.width}px`;
  c.style.height = `${box.height}px`;
  ask({ screen: Math.min(innerWidth, innerHeight) });
}

// ---- a game this page does not fit ----
// The scene uses the game's own scripts; a build that changed one of them breaks it, and the engine says so in the console.
let unfit = false;
function changed() {
  if (unfit) return;
  unfit = true;
  waiting("Bản game này đã đổi, trang thử động tác chưa theo kịp nên không hiện đúng. Bạn báo lại để trang được cập nhật nhé.");
}
const error = console.error.bind(console);
console.error = (...said) => {
  error(...said);
  if (/SCRIPT ERROR|anim_lab\.gd|Parse Error/.test(said.join(" "))) changed();
};

// ---- what the scene tells ----
window.aaPage = {
  told(what, json) {
    const d = JSON.parse(json);
    if (what === "ready") ready(d);
    else if (what === "moves") gotMoves(d);
    else if (what === "shown") { busy = false; waiting(""); $("hud").hidden = false; s.move = d.move; s.frame = d.frame; draw(); hud(); }
    else if (what === "unfit") changed();
    else if (what === "failed") { busy = false; waiting(`Không mở được: ${d.error}`); console.error("lab failed", d.error); }
  },
  tick(frame, play) {
    s.frame = frame;
    if (s.play !== play && !busy) { s.play = play; transport(); address(); }
    hud();
  },
};
function ask(what) {
  Object.assign(s, what);
  if (what.move === "") s.move = "";
  send?.(JSON.stringify(what));
}
function ready(d) {
  send = window.aaLabSet;
  weapons = d.weapons.sort((a, b) => a.name.localeCompare(b.name, "vi"));
  // The new models first, then as the game lists them.
  heroes = d.heroes;
  Object.assign(s, readAddress());
  if (!heroes.some((h) => h.id === s.hero)) s.hero = heroes.find((h) => NEW.has(h.id))?.id || heroes[0].id;
  picks();
  const from = { ...s };
  if (!from.move) { delete from.move; delete from.frame; }
  waiting("Đang tải nhân vật…");
  ask(from);
}
function picks() {
  const order = [...heroes].sort((a, b) => NEW.has(b.id) - NEW.has(a.id));
  $("hero").replaceChildren(...order.map((h) => make("option", { value: h.id, textContent: `${h.name} · ${NEW.has(h.id) ? "model mới" : "model cũ, động tác mới"}` })));
  $("weapon").replaceChildren(make("option", { value: "", textContent: "Tay không" }), ...weapons.map((w) => make("option", { value: w.id, textContent: w.name })));
  $("hero").value = s.hero;
  $("weapon").value = s.weapon;
}
function gotMoves(d) {
  if (d.new !== NEW.has(d.hero)) { if (d.new) NEW.add(d.hero); else NEW.delete(d.hero); }
  const many = {};
  moves = d.moves.map((m) => {
    many[m.group] = (many[m.group] || 0) + 1;
    return { ...m, label: label(m, many[m.group]) };
  });
  picks();
}
const hero = (id) => heroes.find((h) => h.id === id)?.name || id;
const weapon = (id) => (id ? weapons.find((w) => w.id === id)?.name || id : "Tay không");
/** A move's words: the game's own for a skill, else names.js by the name without the heroine's and the weapon's. */
function label(m, n) {
  if (m.name) return m.name;
  let name = m.id.replace(/ \(\d+\)$/, "");
  for (const h of heroes) if (name.startsWith(`${h.name} `)) name = name.slice(h.name.length + 1);
  const words = window.AA_NAMES;
  // (Her own arrival has words of its own, under its whole name.)
  let said = words[m.id] || words[name];
  for (let rest = name; !said && rest.includes(" "); said = words[rest]) rest = rest.slice(rest.indexOf(" ") + 1);
  said ||= `${GROUPS.find((g) => g[0] === m.group)[2]} ${n}`;
  return m.last ? `${said} (kết liễu)` : said;
}
const current = () => moves.find((m) => m.id === s.move);

// ---- drawing the controls ----
const button = (text, on, act, sub = "") => {
  const b = make("button", { onclick: act }, text);
  if (on !== null) b.setAttribute("aria-pressed", on);
  if (sub) b.append(make("small", { textContent: sub }));
  return b;
};
function draw() {
  const m = current();
  if (m) group = m.group;
  $("hero").value = s.hero;
  $("weapon").value = s.weapon;
  drawMoves();
  drawViews();
  drawShows();
  transport();
  address();
}
function drawMoves() {
  const strip = $("groups"), left = strip.scrollLeft;
  strip.replaceChildren(...GROUPS.filter((g) => moves.some((m) => m.group === g[0])).map(([id, name]) => {
    const b = make("button", { textContent: name, onclick: () => { group = id; drawMoves(); } });
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", id === group);
    return b;
  }));
  strip.scrollLeft = left;
  const on = strip.querySelector("[aria-selected=true]");
  if (on && (on.offsetLeft < strip.scrollLeft || on.offsetLeft + on.offsetWidth > strip.scrollLeft + strip.clientWidth)) strip.scrollLeft = on.offsetLeft - 12;
  $("moves").replaceChildren(...moves.filter((m) => m.group === group).map((m) => button(m.label, m.id === s.move, () => pick(m), m.id)));
}
function drawViews() {
  $("views").replaceChildren(...Object.entries(VIEWS).map(([id, [name, yaw, pitch]]) => button(name, s.view === id && s.yaw === yaw && s.pitch === pitch && s.zoom === 1, () => { ask({ view: id, yaw, pitch, zoom: 1 }); drawViews(); address(); })));
}
const wanted = (m) => foePick[m.group] ?? (m.group === "blow" || m.role === "throw");
function drawShows() {
  $("shows").replaceChildren(...Object.entries(SHOWS).map(([id, name]) => {
    const b = button(name, s[id], () => { if (id === "foe") foePick[current().group] = !s.foe; ask({ [id]: !s[id] }); drawShows(); address(); });
    b.disabled = id === "foe" && !current()?.foe;
    return b;
  }));
}
function transport() {
  const m = current();
  $("play").textContent = s.play ? "Dừng" : "Phát";
  $("loop").setAttribute("aria-pressed", s.loop);
  $("speed").value = s.speed;
  $("rate").textContent = `${String(+s.speed.toFixed(2)).replace(".", ",")}×`;
  if (!m) return;
  $("at").max = m.frames - 1;
  $("marks").replaceChildren(...m.hits.map((h) => {
    const b = make("b", { textContent: h.main ? "▼ trúng" : "▼", className: h.main ? "" : "touch" });
    if (h.main && m.role === "draw") b.textContent = "▼ có vũ khí";
    else if (h.main && m.role === "throw") b.textContent = "▼ buông tay";
    else if (h.main && m.group !== "blow") b.textContent = "▼ ra chiêu";
    b.style.left = `${(100 * h.frame) / (m.frames - 1)}%`;
    return b;
  }));
}
function hud() {
  const m = current();
  if (!m) return;
  if (document.activeElement !== $("at") || s.play) $("at").value = s.frame;
  $("at").setAttribute("aria-valuetext", `khung ${s.frame + 1}`);
  $("hud").textContent = `${m.label} · khung ${s.frame + 1}/${m.frames} · ${(s.frame / m.fps).toFixed(2).replace(".", ",")} giây`;
}

// ---- what he does ----
function load(what) {
  busy = true;
  for (const k of Object.keys(loads)) delete loads[k];
  progress("", 0, 1);
  delete loads[""];
  waiting("Đang tải…", true);
  ask(what);
}
function pick(m) {
  ask({ move: m.id, frame: 0, play: true, foe: wanted(m) });
  busy = true;
}
/** The same kind of move for another heroine or weapon: the one of that name if she has it, else her first of the group. */
let sought = null;
function other(what) {
  const m = current();
  sought = m && { group: m.group, at: moves.filter((x) => x.group === m.group).indexOf(m), role: m.role };
  load({ ...what, move: "", play: true, frame: 0 });
}
$("hero").onchange = (e) => other({ hero: e.target.value });
$("weapon").onchange = (e) => other({ weapon: e.target.value });
const told = window.aaPage.told;
window.aaPage.told = (what, json) => {
  told(what, json);
  if (what !== "shown" || !sought) return;
  const same = moves.filter((m) => m.group === sought.group);
  const to = same.find((m) => m.role === sought.role && sought.group !== "blow") || same[Math.min(sought.at, same.length - 1)];
  sought = null;
  if (to && to.id !== s.move) pick(to);
};
const step = (n) => {
  const m = current();
  if (!m) return;
  const to = m.loop ? (s.frame + n + m.frames) % m.frames : Math.min(m.frames - 1, Math.max(0, s.frame + n));
  ask({ play: false, frame: to });
  transport();
};
$("prev").onclick = () => step(-1);
$("next").onclick = () => step(1);
$("play").onclick = () => {
  const m = current();
  const ended = m && !m.loop && s.frame >= m.frames - 1;
  ask({ play: !s.play, ...(!s.play && ended ? { frame: 0 } : {}) });
  transport();
  address();
};
$("loop").onclick = () => { ask({ loop: !s.loop }); transport(); };
$("speed").oninput = (e) => { ask({ speed: +e.target.value }); transport(); };
$("at").oninput = (e) => { ask({ play: false, frame: +e.target.value }); transport(); hud(); };
addEventListener("keydown", (e) => {
  if (/TEXTAREA|SELECT|INPUT/.test(e.target.tagName)) return;
  if (e.key === "ArrowLeft") step(-1);
  else if (e.key === "ArrowRight") step(1);
  else if (e.key === " " && e.target.tagName !== "BUTTON") $("play").click();
  else return;
  e.preventDefault();
});
// Drag to turn her, pinch or wheel for size.
const down = new Map();
let apart = 0;
const touch = $("touch");
const turned = () => { drawViews(); address(); };
touch.onpointerdown = (e) => { touch.setPointerCapture(e.pointerId); down.set(e.pointerId, [e.clientX, e.clientY]); apart = 0; };
touch.onpointerup = touch.onpointercancel = (e) => { down.delete(e.pointerId); apart = 0; turned(); };
touch.onpointermove = (e) => {
  const was = down.get(e.pointerId);
  if (!was) return;
  down.set(e.pointerId, [e.clientX, e.clientY]);
  if (down.size === 1) {
    const yaw = ((s.yaw - (e.clientX - was[0]) * 0.5 + 540) % 360) - 180;
    ask({ yaw: +yaw.toFixed(1), pitch: +Math.min(80, Math.max(-5, s.pitch + (e.clientY - was[1]) * 0.35)).toFixed(1) });
  } else if (down.size === 2) {
    const [a, b] = [...down.values()], now = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (apart) ask({ zoom: size(s.zoom * (now / apart)) });
    apart = now;
  }
};
const size = (z) => +Math.min(6, Math.max(0.5, z)).toFixed(3);
let settle = 0;
$("stage").addEventListener("wheel", (e) => {
  e.preventDefault();
  ask({ zoom: size(s.zoom * Math.exp(-e.deltaY * 0.0012)) });
  clearTimeout(settle);
  settle = setTimeout(turned, 200);
}, { passive: false });

// ---- the address carries the moment ----
const plain = (d) => { const v = VIEWS[d.view]; return v && d.yaw === v[1] && d.pitch === v[2] && d.zoom === 1; };
function link(d) {
  const q = new URLSearchParams({ hero: d.hero, weapon: d.weapon, clip: d.move, frame: d.frame + 1, view: d.view });
  if (!plain(d)) q.set("turn", [d.yaw, d.pitch, d.zoom].join(","));
  if (d.foe) q.set("foe", 1);
  return `${here}?${q}`;
}
let late = 0;
function address() {
  clearTimeout(late);
  // (While it plays the address names the move alone: it then opens playing.)
  late = setTimeout(() => {
    if (!s.move) return;
    const q = new URL(link(s));
    if (s.play) q.searchParams.delete("frame");
    try { history.replaceState(null, "", q); } catch { /* too often: the next one */ }
  }, 300);
}
function readAddress() {
  const out = {}, view = VIEWS[params.get("view")] ? params.get("view") : "side";
  if (params.has("hero")) out.hero = params.get("hero");
  if (params.has("weapon")) out.weapon = params.get("weapon");
  if (params.has("clip")) out.move = params.get("clip");
  if (params.has("frame")) Object.assign(out, { frame: Math.max(0, +params.get("frame") - 1 || 0), play: false });
  const turn = (params.get("turn") || "").split(",").map(Number);
  const own = turn.length === 3 && turn.every(Number.isFinite);
  return { ...out, view, yaw: own ? turn[0] : VIEWS[view][1], pitch: own ? turn[1] : VIEWS[view][2], zoom: own ? size(turn[2]) : 1, foe: params.get("foe") === "1" };
}

// ---- notes ----
const keep = () => { try { localStorage.setItem(KEEP, JSON.stringify(notes)); } catch { say("Trình duyệt này không lưu được. Hãy sao chép ghi chú trước khi đóng trang."); } };
const say = (t) => { $("say").textContent = t; };
const title = (n) => `${n.names} · khung ${n.frame + 1}/${n.frames} · ${plain(n) ? `góc ${VIEWS[n.view][0].toLowerCase()}` : `góc tự xoay từ ${VIEWS[n.view][0].toLowerCase()}`}`;
function drawNotes() {
  $("notes").replaceChildren(...notes.map((n, i) => make("li", {},
    make("button", { className: "go", textContent: `${i + 1}. ${title(n)}`, onclick: () => go(n) }),
    make("button", { textContent: "Xóa", onclick: () => { notes.splice(i, 1); keep(); drawNotes(); } }),
    Object.assign(make("textarea", { value: n.text, placeholder: "Chỗ nào cần sửa?", oninput: (e) => { n.text = e.target.value; keep(); } }), { ariaLabel: `Ghi chú ${i + 1}` }))));
  $("copy").disabled = !notes.length;
}
function go(n) {
  sought = null;
  const { hero, weapon, move, frame, view, yaw, pitch, zoom, foe } = n;
  const what = { hero, weapon, move, frame, view, yaw, pitch, zoom, foe, play: false };
  if (hero !== s.hero || weapon !== s.weapon) load(what); else { busy = true; ask(what); }
}
$("note").onclick = () => {
  const m = current();
  if (!m) return;
  if (s.play) { ask({ play: false, frame: s.frame }); transport(); }
  const { hero: h, weapon: w, move, frame, view, yaw, pitch, zoom, foe } = s;
  notes.push({ hero: h, weapon: w, move, frame, view, yaw, pitch, zoom, foe, frames: m.frames, names: `${hero(h)} · ${weapon(w)} · ${m.label}`, text: "" });
  keep();
  drawNotes();
  const box = $("notes").lastChild.querySelector("textarea");
  box.focus();
  box.scrollIntoView({ block: "nearest" });
};
const lines = () => notes.map((n, i) => `${i + 1}. ${title(n)} [${n.move}]: ${n.text.trim().replace(/\s*\n\s*/g, " / ") || "(chưa ghi)"} ${link(n)}`).join("\n");
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(lines());
  } catch {
    const box = make("textarea", { value: lines() });
    document.body.append(box);
    box.select();
    const done = document.execCommand("copy");
    box.remove();
    if (!done) { say("Trình duyệt không cho sao chép."); return; }
  }
  say(`Đã sao chép ${notes.length} ghi chú, dán vào khung chat là được.`);
};

// ---- start ----
drawNotes();
fit();
new ResizeObserver(fit).observe($("stage"));
(async () => {
  try {
    await list();
    await new Promise((ok, no) => document.head.append(make("script", { src: files["index.js"], onload: ok, onerror: () => no(new Error("không tải được bộ máy của game")) })));
    const missing = Engine.getMissingFeatures({ threads: false });
    if (missing.length) throw new Error(`trình duyệt thiếu ${missing.join(", ")}`);
    await new Engine({ args: ["--audio-driver", "Dummy"], canvas: $("canvas"), canvasResizePolicy: 0, executable: "index", experimentalVK: false, fileSizes: {}, focusCanvas: false, gdextensionLibs: [] }).startGame({});
    // The scene speaks within seconds of the engine's start, on the slowest phone too.
    setTimeout(() => heroes.length || changed(), 60000);
  } catch (err) {
    console.error(err);
    waiting(`Không mở được: ${err.message || err}`);
  }
})();
}
