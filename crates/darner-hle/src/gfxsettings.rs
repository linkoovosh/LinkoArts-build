//! The title's own graphics settings from the F1 menu's GAME GRAPHICS page
//! (`darner_core::game_settings`), put into the title at its own points
//! (LinkoArts; the route is larp's, gamingwithhomie/larp
//! `crates/larp-hle/src/settings.rs` and `apps/larp/src/hooks.rs`,
//! GPL-3.0-or-later, the code here is ours).
//!
//! - At the entry of `frame_settings_mgr_apply(manager, block, flag)`, the
//!   only writer of the title's current settings (the boot apply and every
//!   commit go through it): the values asked for go into `block` before the
//!   title reads it. The title's own value of each field is kept from there,
//!   for a row put back to AS THE GAME HAS IT.
//! - At the entry of `frame_settings_mgr_needs_update(manager)`, the
//!   condition the title asks every frame before its settings manager's
//!   update: when the menu changed a row since the last look
//!   ([`darner_core::game_settings::generation`]), a copy of the current
//!   block with the new values goes to the manager's `set` (its vtable slot),
//!   as the title's own menu pages do. The set keeps it pending, and the
//!   update commits it in the same frame; a field of the title's restart list
//!   goes in at its next frame reset instead (a short pause). Nothing is
//!   handed over while the manager holds a pending or restart-pending block
//!   of its own: then at a later frame.
//!
//! Both places are compared byte for byte before anything is written; on
//! another build nothing is hooked and the page changes nothing.

use std::sync::Mutex;
use std::sync::atomic::{AtomicU64, Ordering};

use darner_core::game_settings::{self as gs, BLOCK_SIZE, GAME_SETTINGS};
use darner_loader::callhook::{self, Regs};

/// `frame_settings_mgr_apply`: push r15; push r14; push r13.
const APPLY: usize = 0x01d7_0c40;
const APPLY_PROLOGUE: [u8; 6] = [0x41, 0x57, 0x41, 0x56, 0x41, 0x55];
/// `frame_settings_mgr_needs_update`: mov edx, [rcx+840h]; mov al, 1.
const ASK: usize = 0x004f_6c90;
const ASK_PROLOGUE: [u8; 8] = [0x8B, 0x91, 0x40, 0x08, 0x00, 0x00, 0xB0, 0x01];
/// In the manager: the current block, the pending block's flag and the
/// restart-pending flag (bytes, 1 while such a block waits), and the vtable
/// slot of `frame_settings_mgr_set(manager, block) -> bool`.
const CURRENT_AT: usize = 0x848;
const PENDING_FLAG_AT: usize = 0x2488;
const RESTART_FLAG_AT: usize = 0x248B;
const SET_SLOT: usize = 0x40;

/// One row: the value this run gives the title (`None`: the title's own),
/// and the title's own value as its blocks carried it.
#[derive(Clone, Copy, Default)]
struct Row {
    running: Option<f64>,
    title: Option<f64>,
}

struct State {
    rows: Vec<Row>,
    /// Whether the title has applied a block yet (its first apply is logged).
    applied: bool,
}

static STATE: Mutex<Option<State>> = Mutex::new(None);
/// The menu's count of changes ([`gs::generation`]) last handed over.
static SEEN: AtomicU64 = AtomicU64::new(0);

/// A row's value as the environment asks for it (the F1 menu's file, the
/// launcher, or the menu itself in this run), if it is one the row offers.
fn asked(s: &gs::GameSetting) -> Option<f64> {
    std::env::var(s.var).ok().and_then(|v| gs::number(s, &v))
}

fn shown(v: Option<f64>) -> String {
    v.map_or_else(|| "the title's".to_owned(), |v| format!("{v}"))
}

/// Hooks the title's settings apply and its update's condition in the image
/// at `base`.
///
/// # Safety
/// The title image is mapped and bound at `base`, and no title thread runs yet.
pub unsafe fn install(base: usize) {
    let rows: Vec<Row> = GAME_SETTINGS.iter().map(|s| Row { running: asked(s), title: None }).collect();
    let asked_now: Vec<String> = GAME_SETTINGS
        .iter()
        .zip(&rows)
        .filter_map(|(s, r)| r.running.map(|v| format!("{}={v}", s.var)))
        .collect();
    *STATE.lock().unwrap() = Some(State { rows, applied: false });
    SEEN.store(gs::generation(), Ordering::Release);
    // SAFETY: the caller's promise; `hook_entry` compares the prologue first.
    if let Err(e) = unsafe { callhook::hook_entry(base + APPLY, &APPLY_PROLOGUE, applying) } {
        *STATE.lock().unwrap() = None;
        tracing::warn!(error = %e, "game graphics: frame_settings_mgr_apply not hooked (another build?); the GAME GRAPHICS page changes nothing");
        return;
    }
    // SAFETY: as above.
    let live = match unsafe { callhook::hook_entry(base + ASK, &ASK_PROLOGUE, asking) } {
        Ok(()) => true,
        Err(e) => {
            tracing::warn!(error = %e, "game graphics: frame_settings_mgr_needs_update not hooked; changes wait for the next start");
            false
        }
    };
    tracing::info!(
        live,
        asked = %if asked_now.is_empty() { "none".to_owned() } else { asked_now.join(", ") },
        "game graphics: the title's settings hooked"
    );
}

/// At the entry of `frame_settings_mgr_apply(manager, block, flag)`.
unsafe extern "C" fn applying(regs: *mut Regs) {
    // SAFETY: the thunk's saved registers; rdx is the block the title is
    // about to make current, BLOCK_SIZE bytes, read on this thread only.
    let block = unsafe { (*regs).rdx } as *mut u8;
    if block.is_null() {
        return;
    }
    let Ok(mut guard) = STATE.lock() else { return };
    let Some(state) = guard.as_mut() else { return };
    let first = !state.applied;
    state.applied = true;
    let mut ours = Vec::new();
    for (s, row) in GAME_SETTINGS.iter().zip(state.rows.iter_mut()) {
        // SAFETY: the title's block (above); every offset lies inside it.
        let was = unsafe { gs::read(block, s.at, s.kind) };
        match row.running {
            None => row.title = Some(was),
            Some(v) => {
                if row.title.is_none() {
                    row.title = Some(was);
                }
                // SAFETY: as above, writable.
                unsafe { gs::write(block, s.at, s.kind, v) };
                if first {
                    ours.push(format!("{} {v} (the title's {was})", s.var));
                }
            }
        }
    }
    if first {
        tracing::info!(
            ours = %if ours.is_empty() { "nothing of ours".to_owned() } else { ours.join(", ") },
            "game graphics: the title's first settings apply"
        );
    }
}

/// At the entry of `frame_settings_mgr_needs_update(manager)`.
unsafe extern "C" fn asking(regs: *mut Regs) {
    let now = gs::generation();
    if SEEN.load(Ordering::Acquire) == now {
        return;
    }
    // SAFETY: the thunk's saved registers; rcx is the title's settings manager.
    let manager = unsafe { (*regs).rcx } as usize;
    if manager == 0 {
        return;
    }
    // SAFETY: the manager's flag bytes (offsets of this build, checked by the prologues).
    let busy = unsafe {
        ((manager + PENDING_FLAG_AT) as *const u8).read() != 0 || ((manager + RESTART_FLAG_AT) as *const u8).read() != 0
    };
    if busy {
        return;
    }
    let Ok(mut guard) = STATE.lock() else { return };
    let Some(state) = guard.as_mut() else { return };
    // Aligned as the title's own blocks; a copy the title only reads.
    let mut copy = vec![0u128; BLOCK_SIZE.div_ceil(16)];
    let block = copy.as_mut_ptr().cast::<u8>();
    // SAFETY: the manager's current block, BLOCK_SIZE bytes, written only by the
    // apply on this thread.
    unsafe { std::ptr::copy_nonoverlapping((manager + CURRENT_AT) as *const u8, block, BLOCK_SIZE) };
    let mut given = Vec::new();
    for (s, row) in GAME_SETTINGS.iter().zip(state.rows.iter_mut()) {
        let wanted = asked(s);
        if wanted == row.running {
            continue;
        }
        let was = row.running;
        row.running = wanted;
        if let Some(v) = wanted.or(row.title) {
            // SAFETY: our copy, BLOCK_SIZE bytes.
            unsafe { gs::write(block, s.at, s.kind, v) };
            given.push(format!("{} {} -> {}", s.var, shown(was), shown(wanted)));
        }
    }
    SEEN.store(now, Ordering::Release);
    drop(guard);
    if given.is_empty() {
        return;
    }
    // SAFETY: the manager's vtable and its set slot (this build's); the set
    // copies the block into its pending one and does not keep it.
    let changed = unsafe {
        let vtable = *(manager as *const usize);
        let set: extern "system" fn(usize, usize) -> u8 = std::mem::transmute(*((vtable + SET_SLOT) as *const usize));
        set(manager, block as usize)
    };
    tracing::info!(
        changed = changed & 1 != 0,
        given = %given.join(", "),
        "game graphics: given to the title's settings manager"
    );
    drop(copy);
}
