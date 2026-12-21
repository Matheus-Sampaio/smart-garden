use serde::Deserialize;
use std::{collections::HashSet, fmt::Write, num::NonZeroU32};

#[derive(Clone, Copy, Deserialize, PartialEq)]
enum Status {
    Existente,
    Selecionado,
    Faltante,
    Opcional,
}

const SECTIONS: [(Status, &str); 4] = [
    (Status::Existente, "Existente"),
    (Status::Selecionado, "Selecionado"),
    (Status::Faltante, "Faltante"),
    (Status::Opcional, "Opcional"),
];

#[derive(Deserialize)]
struct Item {
    id: String,
    area: String,
    qtd: NonZeroU32,
    item: String,
    referencia: String,
    #[serde(rename = "cartCode")]
    cart_code: Option<String>,
    fechamento: String,
    status: Status,
}

pub fn render(json: &str) -> Result<String, String> {
    let items: Vec<Item> = serde_json::from_str(json).map_err(|err| err.to_string())?;
    let mut ids = HashSet::new();
    for item in &items {
        if item.id.trim().is_empty() || !ids.insert(item.id.as_str()) {
            return Err(format!("ID de item vazio ou duplicado: {:?}", item.id));
        }
    }

    let mut markdown = String::from(
        "# BOM preliminar\n\nGerado a partir de `bom.json`. “Selecionado” indica modelo ou especificação já escolhida e ainda a comprar. “Faltante” inclui itens a especificar e entregáveis a desenvolver. Quantidades de conjuntos abrangem seus componentes internos.\n\n",
    );
    for (index, (status, heading)) in SECTIONS.into_iter().enumerate() {
        if index != 0 {
            markdown.push('\n');
        }
        let _ = writeln!(
            markdown,
            "## {heading}\n\n| ID | Área | Qtd | Item | Referência | Cód. no print | Fechamento |\n|---|---|---:|---|---|---|---|"
        );
        for item in items.iter().filter(|item| item.status == status) {
            let _ = writeln!(
                markdown,
                "| {} | {} | {} | {} | {} | {} | {} |",
                cell(&item.id),
                cell(&item.area),
                item.qtd,
                cell(&item.item),
                cell(&item.referencia),
                cell(item.cart_code.as_deref().unwrap_or("—")),
                cell(&item.fechamento),
            );
        }
    }
    Ok(markdown)
}

fn cell(value: &str) -> String {
    value
        .replace('|', "\\|")
        .replace("\r\n", " ")
        .replace(['\r', '\n'], " ")
}
