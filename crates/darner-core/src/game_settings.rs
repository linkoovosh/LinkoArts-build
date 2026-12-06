//! The title's own graphics settings that the F1 menu changes while the game
//! runs (LinkoArts, the "game graphics" page): where each lies in the
//! title's settings block, how it is stored, the values offered and when a
//! change reaches the picture. The menu (`darner_gpu`) shows them as rows
//! `DARNER_GFX_<KEY>`; `darner_hle::gfxsettings` puts the values into the
//! block the title applies and hands a change made in a run to the title's
//! settings manager, the way the title's own menu does.
//!
//! The block (0x6F8 bytes) is the one `frame_settings_mgr_apply` takes and
//! makes current; offsets here are of the block. Places, kinds and the
//! split between changes taken at once and those taken at the title's frame
//! reset are from larp (CNF build, gamingwithhomie/larp,
//! `crates/larp-game/src/settings.rs`, GPL-3.0-or-later), which lists them
//! as read in the title's code but with their effect on a PC not measured.
//! Here too: none of them is measured yet.

/// The size of a settings block.
pub const BLOCK_SIZE: usize = 0x6F8;

/// How a field is stored.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Kind {
    /// One byte, 0 or 1.
    Bool,
    I32,
    F32,
}

/// When a changed value reaches the game.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum When {
    /// Within a frame or two: the title takes the field without a reset.
    Now,
    /// At the title's frame reset, which its settings manager asks for:
    /// the render targets and pools are made again (a short pause).
    Reset,
}

/// One setting: the menu's variable (`DARNER_GFX_` and the key), its label
/// and help (message keys of `locales/*.json`), its place and kind in the
/// block, the values offered as the menu shows them (the first, empty one
/// leaves the title's own value; the others are numbers as text, with their
/// label or message key) and when a change takes effect.
#[derive(Debug, Clone, Copy)]
pub struct GameSetting {
    pub var: &'static str,
    pub label: &'static str,
    pub help: &'static str,
    pub at: usize,
    pub kind: Kind,
    pub values: &'static [(&'static str, &'static str)],
    pub when: When,
}

/// The value that leaves the title's own setting.
pub const TITLES: (&str, &str) = ("", "menu.value.gfx_title");

const QUALITY: &[(&str, &str)] = &[
    TITLES,
    ("0", "menu.option.gfx_quality.low"),
    ("1", "menu.option.gfx_quality.medium"),
    ("2", "menu.option.gfx_quality.high"),
    ("3", "menu.option.gfx_quality.ultra"),
];
const SWITCH: &[(&str, &str)] = &[TITLES, ("0", "menu.value.off"), ("1", "menu.value.on")];
const SCALE: &[(&str, &str)] = &[
    TITLES,
    ("0.25", "0.25"),
    ("0.5", "0.5"),
    ("0.75", "0.75"),
    ("1", "1"),
    ("1.5", "1.5"),
    ("2", "2"),
];

const fn row(var: &'static str, label: &'static str, help: &'static str, at: usize, kind: Kind, values: &'static [(&'static str, &'static str)], when: When) -> GameSetting {
    GameSetting { var, label, help, at, kind, values, when }
}

/// Every row of the page, in the menu's order.
pub const GAME_SETTINGS: &[GameSetting] = &[
    // How far detail reaches, and what is drawn.
    row("DARNER_GFX_LOD_SCALE", "menu.setting.gfx.lod_scale", "menu.setting.gfx.lod_scale.help", 0x524, Kind::F32, SCALE, When::Now),
    row("DARNER_GFX_GRASS_LOD", "menu.setting.gfx.grass_lod", "menu.setting.gfx.grass_lod.help", 0x518, Kind::F32, SCALE, When::Now),
    row(
        "DARNER_GFX_SMALL_CULL",
        "menu.setting.gfx.small_cull",
        "menu.setting.gfx.small_cull.help",
        0x55c,
        Kind::F32,
        &[TITLES, ("0", "0"), ("0.5", "0.5"), ("1", "1"), ("2", "2"), ("4", "4")],
        When::Now,
    ),
    row(
        "DARNER_GFX_VEHICLE_HD_COUNT",
        "menu.setting.gfx.vehicle_hd_count",
        "menu.setting.gfx.vehicle_hd_count.help",
        0x5dc,
        Kind::I32,
        &[TITLES, ("0", "0"), ("1", "1"), ("2", "2"), ("3", "3"), ("4", "4"), ("6", "6"), ("8", "8")],
        When::Now,
    ),
    row(
        "DARNER_GFX_VEHICLE_LOD_BIAS",
        "menu.setting.gfx.vehicle_lod_bias",
        "menu.setting.gfx.vehicle_lod_bias.help",
        0x5d4,
        Kind::F32,
        &[TITLES, ("-1", "-1"), ("-0.5", "-0.5"), ("0", "0"), ("0.5", "0.5"), ("1", "1")],
        When::Now,
    ),
    // Textures: how far their detail reaches, and how good they get.
    row(
        "DARNER_GFX_TEX_DISTANCE",
        "menu.setting.gfx.tex_distance",
        "menu.setting.gfx.tex_distance.help",
        0x528,
        Kind::F32,
        &[TITLES, ("0.25", "0.25"), ("0.5", "0.5"), ("0.75", "0.75"), ("1", "1"), ("1.5", "1.5"), ("2", "2"), ("4", "4")],
        When::Now,
    ),
    row("DARNER_GFX_TEX_BUILDINGS", "menu.setting.gfx.tex_buildings", "menu.setting.gfx.tex_buildings.help", 0x538, Kind::F32, SCALE, When::Now),
    row("DARNER_GFX_TEX_OBJECTS", "menu.setting.gfx.tex_objects", "menu.setting.gfx.tex_objects.help", 0x53c, Kind::F32, SCALE, When::Now),
    row("DARNER_GFX_TEX_HD", "menu.setting.gfx.tex_hd", "menu.setting.gfx.tex_hd.help", 0x540, Kind::F32, SCALE, When::Now),
    row(
        "DARNER_GFX_TEX_DISTANT",
        "menu.setting.gfx.tex_distant",
        "menu.setting.gfx.tex_distant.help",
        0x548,
        Kind::F32,
        &[TITLES, ("0.5", "0.5"), ("1", "1"), ("1.5", "1.5"), ("2", "2"), ("3", "3"), ("4", "4"), ("8", "8")],
        When::Now,
    ),
    row("DARNER_GFX_TEX_STREAMING", "menu.setting.gfx.tex_streaming", "menu.setting.gfx.tex_streaming.help", 0x564, Kind::I32, QUALITY, When::Now),
    row(
        "DARNER_GFX_TEX_UPGRADES",
        "menu.setting.gfx.tex_upgrades",
        "menu.setting.gfx.tex_upgrades.help",
        0x560,
        Kind::I32,
        &[TITLES, ("1", "1"), ("2", "2"), ("5", "5"), ("10", "10"), ("20", "20"), ("40", "40")],
        When::Now,
    ),
    row("DARNER_GFX_PED_TEXTURES", "menu.setting.gfx.ped_textures", "menu.setting.gfx.ped_textures.help", 0x57c, Kind::I32, QUALITY, When::Now),
    row("DARNER_GFX_VEHICLE_TEXTURES", "menu.setting.gfx.vehicle_textures", "menu.setting.gfx.vehicle_textures.help", 0x5d8, Kind::I32, QUALITY, When::Now),
    row("DARNER_GFX_WEAPON_TEXTURES", "menu.setting.gfx.weapon_textures", "menu.setting.gfx.weapon_textures.help", 0x610, Kind::I32, QUALITY, When::Now),
    // Shadows and light.
    row("DARNER_GFX_SUN_SHADOWS", "menu.setting.gfx.sun_shadows", "menu.setting.gfx.sun_shadows.help", 0x4a0, Kind::I32, QUALITY, When::Reset),
    row("DARNER_GFX_LOCAL_SHADOWS", "menu.setting.gfx.local_shadows", "menu.setting.gfx.local_shadows.help", 0x4b8, Kind::I32, QUALITY, When::Reset),
    row("DARNER_GFX_SOFT_SHADOWS", "menu.setting.gfx.soft_shadows", "menu.setting.gfx.soft_shadows.help", 0x5ac, Kind::I32, QUALITY, When::Reset),
    row("DARNER_GFX_GRASS_SHADOWS", "menu.setting.gfx.grass_shadows", "menu.setting.gfx.grass_shadows.help", 0x5a4, Kind::I32, QUALITY, When::Now),
    row("DARNER_GFX_LONG_SHADOWS", "menu.setting.gfx.long_shadows", "menu.setting.gfx.long_shadows.help", 0x5a8, Kind::Bool, SWITCH, When::Now),
    row("DARNER_GFX_LIGHTING", "menu.setting.gfx.lighting", "menu.setting.gfx.lighting.help", 0x4b4, Kind::I32, QUALITY, When::Now),
    row("DARNER_GFX_GI", "menu.setting.gfx.gi", "menu.setting.gfx.gi.help", 0x4a8, Kind::I32, QUALITY, When::Reset),
    row("DARNER_GFX_REFLECTIONS", "menu.setting.gfx.reflections", "menu.setting.gfx.reflections.help", 0x4c4, Kind::I32, QUALITY, When::Reset),
    row("DARNER_GFX_MIRRORS", "menu.setting.gfx.mirrors", "menu.setting.gfx.mirrors.help", 0x4bc, Kind::I32, QUALITY, When::Reset),
    row("DARNER_GFX_VOLUMETRICS", "menu.setting.gfx.volumetrics", "menu.setting.gfx.volumetrics.help", 0x4d8, Kind::I32, QUALITY, When::Now),
    row("DARNER_GFX_VOLUMETRIC_LIGHT", "menu.setting.gfx.volumetric_light", "menu.setting.gfx.volumetric_light.help", 0x5e0, Kind::I32, QUALITY, When::Reset),
    // Effects and the world.
    row("DARNER_GFX_PARTICLES", "menu.setting.gfx.particles", "menu.setting.gfx.particles.help", 0x4c0, Kind::I32, QUALITY, When::Now),
    row("DARNER_GFX_TREES", "menu.setting.gfx.trees", "menu.setting.gfx.trees.help", 0x5c8, Kind::I32, QUALITY, When::Now),
    row("DARNER_GFX_WATER", "menu.setting.gfx.water", "menu.setting.gfx.water.help", 0x4dc, Kind::I32, QUALITY, When::Now),
    row("DARNER_GFX_DECALS", "menu.setting.gfx.decals", "menu.setting.gfx.decals.help", 0x500, Kind::I32, QUALITY, When::Now),
    row("DARNER_GFX_SKIN", "menu.setting.gfx.skin", "menu.setting.gfx.skin.help", 0x4c8, Kind::I32, QUALITY, When::Reset),
];

/// Counts the menu's changes of these rows while the game runs (the menu
/// sets the variable, then calls [`changed`]); the hook that hands them to
/// the title compares it with the count it last saw.
static GENERATION: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(0);

/// A row's variable was changed in this run.
pub fn changed() {
    GENERATION.fetch_add(1, std::sync::atomic::Ordering::Release);
}

/// How many changes [`changed`] has counted.
pub fn generation() -> u64 {
    GENERATION.load(std::sync::atomic::Ordering::Acquire)
}

/// The row of a variable.
pub fn find(var: &str) -> Option<&'static GameSetting> {
    GAME_SETTINGS.iter().find(|s| s.var == var)
}

/// A value's number, when it is one of the row's (the empty value, the
/// title's own, has none).
pub fn number(setting: &GameSetting, text: &str) -> Option<f64> {
    let text = text.trim();
    if text.is_empty() {
        return None;
    }
    let v: f64 = text.parse().ok()?;
    setting
        .values
        .iter()
        .filter_map(|(t, _)| t.parse::<f64>().ok())
        .any(|offered| (offered - v).abs() < 1e-6)
        .then_some(v)
}

/// Reads a field of `block` as a number.
///
/// # Safety
/// `block` must point at [`BLOCK_SIZE`] readable bytes.
pub unsafe fn read(block: *const u8, at: usize, kind: Kind) -> f64 {
    // SAFETY: the caller's block; every offset of the table lies inside it.
    unsafe {
        let p = block.add(at);
        match kind {
            Kind::Bool => f64::from(p.read()),
            Kind::I32 => f64::from(p.cast::<i32>().read_unaligned()),
            Kind::F32 => f64::from(p.cast::<f32>().read_unaligned()),
        }
    }
}

/// Writes a number into a field of `block`.
///
/// # Safety
/// `block` must point at [`BLOCK_SIZE`] writable bytes.
pub unsafe fn write(block: *mut u8, at: usize, kind: Kind, v: f64) {
    // SAFETY: the caller's block; every offset of the table lies inside it.
    unsafe {
        let p = block.add(at);
        match kind {
            Kind::Bool => p.write(u8::from(v != 0.0)),
            Kind::I32 => p.cast::<i32>().write_unaligned(v as i32),
            Kind::F32 => p.cast::<f32>().write_unaligned(v as f32),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_row_lies_in_the_block_and_has_its_own_variable() {
        for (i, s) in GAME_SETTINGS.iter().enumerate() {
            let size = if s.kind == Kind::Bool { 1 } else { 4 };
            assert!(s.at + size <= BLOCK_SIZE, "{}", s.var);
            assert!(s.var.starts_with("DARNER_GFX_"), "{}", s.var);
            assert_eq!(s.values[0], TITLES, "{}", s.var);
            assert!(GAME_SETTINGS[..i].iter().all(|o| o.var != s.var && o.at != s.at), "{}", s.var);
            for (text, _) in &s.values[1..] {
                assert!(number(s, text).is_some(), "{} {text}", s.var);
            }
        }
    }

    #[test]
    fn values_not_offered_are_not_taken() {
        let lod = find("DARNER_GFX_LOD_SCALE").unwrap();
        assert_eq!(number(lod, "0.5"), Some(0.5));
        assert_eq!(number(lod, ""), None);
        assert_eq!(number(lod, "0.3"), None);
        assert_eq!(number(lod, "x"), None);
    }

    #[test]
    fn fields_are_read_back_as_written() {
        let mut block = vec![0u8; BLOCK_SIZE];
        for s in GAME_SETTINGS {
            let v = number(s, s.values.last().unwrap().0).unwrap();
            // SAFETY: a block of BLOCK_SIZE bytes.
            unsafe {
                write(block.as_mut_ptr(), s.at, s.kind, v);
                assert_eq!(read(block.as_ptr(), s.at, s.kind), v, "{}", s.var);
            }
        }
    }
}
