/// Cargo runs this before it compiles the app: Tauri reads tauri.conf.json, and gets ready what the app is built with
/// (on Windows, the program's icon and details).
fn main() {
    tauri_build::build()
}
