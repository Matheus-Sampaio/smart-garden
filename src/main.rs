mod bom;

use std::{
    env, fs,
    io::{self, Write},
    path::PathBuf,
    process::ExitCode,
};

fn main() -> ExitCode {
    match run() {
        Ok(()) => ExitCode::SUCCESS,
        Err(error) => {
            eprintln!("garden-bom: {error}");
            ExitCode::FAILURE
        }
    }
}

fn run() -> Result<(), String> {
    let args: Vec<_> = env::args_os().skip(1).collect();
    match args.as_slice() {
        [flag] if flag == "--version" => {
            println!("garden-bom {}", env!("CARGO_PKG_VERSION"));
            Ok(())
        }
        [action, source] if action == "render" => {
            let markdown = render(PathBuf::from(source))?;
            io::stdout()
                .lock()
                .write_all(markdown.as_bytes())
                .map_err(|err| err.to_string())
        }
        [action, source, target] if action == "check" => {
            let markdown = render(PathBuf::from(source))?;
            let target = PathBuf::from(target);
            let actual = fs::read_to_string(&target)
                .map_err(|err| format!("{}: {err}", target.display()))?;
            if actual.replace("\r\n", "\n") != markdown {
                return Err(format!("BOM desatualizado em {}", target.display()));
            }
            Ok(())
        }
        _ => Err("uso: garden-bom render FONTE.json | check FONTE.json BOM.md".into()),
    }
}

fn render(source: PathBuf) -> Result<String, String> {
    let json = fs::read_to_string(&source).map_err(|err| format!("{}: {err}", source.display()))?;
    bom::render(&json).map_err(|err| format!("{}: {err}", source.display()))
}
