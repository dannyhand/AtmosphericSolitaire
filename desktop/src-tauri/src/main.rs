// Atmospheric Solitaire for the desktop: Windows, macOS and Linux.
//
// A window with the same page as the website. The game's files are inside the program (tools/app-files.mjs puts them in
// desktop/dist, and Tauri takes them from there), so it plays without a connection. Three things that a page can't do by
// itself in here are done below, when desktop/shim.js asks for them.

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri_plugin_dialog::DialogExt;
use tauri_plugin_opener::OpenerExt;

/// Only links to websites may be opened: never a file or another program.
fn website(url: &str) -> Result<url::Url, String> {
    let url = url::Url::parse(url).map_err(|e| e.to_string())?;
    match url.scheme() {
        "http" | "https" => Ok(url),
        other => Err(format!("{other} isn't opened")),
    }
}

/// Opens a link in the browser.
#[tauri::command]
fn open_url(app: tauri::AppHandle, url: String) -> Result<(), String> {
    let url = website(&url)?;
    app.opener()
        .open_url(url.as_str(), None::<&str>)
        .map_err(|e| e.to_string())
}

/// Only a plain name may be proposed for a file: letters, digits, dots and dashes. (It's the player who says where it goes.)
fn plain(name: &str) -> bool {
    name.starts_with(|c: char| c.is_ascii_alphanumeric())
        && name.chars().all(|c| c.is_ascii_alphanumeric() || ".-".contains(c))
}

/// Asks where to save the player's backup, and writes it there. False: they closed the window.
#[tauri::command]
async fn save_file(app: tauri::AppHandle, name: String, text: String) -> Result<bool, String> {
    if !plain(&name) {
        return Err("no name for a file".into());
    }
    let asked = app.dialog().file().set_file_name(name).add_filter("JSON", &["json"]);
    let Some(file) = asked.blocking_save_file() else {
        return Ok(false);
    };
    let path = file.into_path().map_err(|e| e.to_string())?;
    std::fs::write(path, text).map_err(|e| e.to_string())?;
    Ok(true)
}

/// Goes to full screen, or back from it.
#[tauri::command]
fn switch_fullscreen(window: tauri::WebviewWindow) -> Result<(), String> {
    let now = window.is_fullscreen().map_err(|e| e.to_string())?;
    window.set_fullscreen(!now).map_err(|e| e.to_string())
}

/// Starts the app, with the window that tauri.conf.json describes. It's over when that's closed.
fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![open_url, save_file, switch_fullscreen])
        .run(tauri::generate_context!())
        .expect("the game's window couldn't be opened");
}

#[cfg(test)]
mod tests {
    use super::{plain, website};

    /// Links to websites are let through, and nothing else.
    #[test]
    fn links() {
        assert!(website("https://lettersphere.net/").is_ok());
        assert!(website("file:///etc/passwd").is_err());
        assert!(website("javascript:alert(1)").is_err());
        assert!(website("no link").is_err());
    }

    /// A backup's name is fine, and nothing that names a folder.
    #[test]
    fn names() {
        assert!(plain("solitaire-backup-2026-12-30-0953.json"));
        assert!(!plain("../backup.json"));
        assert!(!plain("C:\\backup.json"));
        assert!(!plain(""));
    }
}
