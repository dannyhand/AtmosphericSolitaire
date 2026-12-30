// Atmospheric Solitaire for the desktop: Windows, macOS and Linux.
//
// A window with the same page as the website. The game's files are inside the program (tools/app-files.mjs puts them in
// desktop/dist, and Tauri takes them from there), so it plays without a connection. Two things that a page can't do by
// itself in here are done below, when desktop/shim.js asks for them.

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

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

/// Goes to full screen, or back from it.
#[tauri::command]
fn switch_fullscreen(window: tauri::WebviewWindow) -> Result<(), String> {
    let now = window.is_fullscreen().map_err(|e| e.to_string())?;
    window.set_fullscreen(!now).map_err(|e| e.to_string())
}

/// Starts the app, with the window that tauri.conf.json describes. It's over when that's closed.
fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![open_url, switch_fullscreen])
        .run(tauri::generate_context!())
        .expect("the game's window couldn't be opened");
}

#[cfg(test)]
mod tests {
    use super::website;

    /// Links to websites are let through, and nothing else.
    #[test]
    fn links() {
        assert!(website("https://lettersphere.net/").is_ok());
        assert!(website("file:///etc/passwd").is_err());
        assert!(website("javascript:alert(1)").is_err());
        assert!(website("no link").is_err());
    }
}
