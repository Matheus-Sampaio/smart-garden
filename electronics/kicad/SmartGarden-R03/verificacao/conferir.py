"""Execute com o Python distribuído com o KiCad 10."""
from pathlib import Path
import json
import pcbnew as k

directory = Path(__file__).resolve().parent
board = k.LoadBoard(str(directory.parent / "SmartGarden-R03.kicad_pcb"))
parts = {part.GetReference(): part for part in board.GetFootprints()}
pads = {
    f"{ref}.{pad.GetNumber()}": pad
    for ref, part in parts.items()
    for pad in part.Pads() if pad.GetNumber()
}

def same(*pins):
    names = {pads[pin].GetNetname() for pin in pins}
    if len(names) != 1 or not next(iter(names)):
        raise ValueError(f"Rede divergente em {pins}: {names}")
    return next(iter(names))

main = same("Q5.3", "C5.1", "TP1.1", "JP1.1", "J8.1", "Q6.3", "R35.1")
input_5v = same("J9.1", "F1.1")
fused = same("F1.2", "Q5.2")
dev = same("JP1.2", "J6.21")
logic = same("J6.1", "J6.2", "J5.1", "J10.1", "J11.1", "J12.1", "TP2.1")
ground_pins = ["J9.2", "TP3.1", "J6.22", "J7.1", "J7.21", "J7.22", "J5.2",
               "J5.5", "J8.2", "J10.2", "J11.2", "J12.2", "J13.2", "J14.2",
               "J15.1", "U1.3", "Q8.3", "Q9.3", "R14.2", "R17.2"]
ground = same(*ground_pins, *(f"J{i}.2" for i in range(1, 5)))
soil = same("Q6.2", "Q7.3", "R37.1", "J1.1", "J2.1", "J3.1")
leak = same("Q7.2", "J4.1")
assert len({input_5v, fused, main, dev, logic, soil, leak, ground}) == 8
analog = []
for i, r in enumerate([1, 3, 5, 6], start=1):
    same(f"J{i}.3", f"R{r}.1")
    analog.append(same(f"R{r}.2", f"C{i}.1", f"J5.{i+6}"))
assert len(set(analog)) == 4
i2c = [same("J5.4", "J6.12", "J10.3", "J11.3"), same("J5.3", "J6.15", "J10.4", "J11.4"),
       same("J6.4", "J12.3"), same("J6.5", "J12.4")]
assert len(set(i2c)) == 4
for i, r in enumerate([9, 22, 24, 26], start=1):
    same(f"J6.{15+i}", f"R{r}.1")
    same(f"R{r}.2", f"Q{i}.2", f"R{r+1}.1")
    same(f"Q{i}.1", f"J8.{i+2}")
    same("J9.2", f"Q{i}.3", f"R{r+1}.2")
same("J6.8", "J13.1", "J15.3")
same("J6.20", "J14.1", "J15.4")
same("TP4.1", "U1.1", "R34.1")
same("U1.2", "TP2.1")
same("J6.9", "R36.1", "R15.1")
same("Q5.1", "R11.1")
for mos, transistor, resistor, pullup, pulldown in [(6,8,34,35,13),(7,9,36,37,16)]:
    same(f"Q{mos}.1", f"Q{transistor}.1", f"R{pullup}.2")
    same(f"Q{transistor}.2", f"R{resistor}.2", f"R{pulldown}.1")
    same(f"R{pulldown}.2", "TP3.1")
for i in range(1,5):
    same(f"D{i}.1","TP2.1")
    same(f"D{i}.2",f"D{i+4}.1",f"J5.{i+6}")
    same(f"D{i+4}.2","TP3.1")
assert all(pad.GetAttribute() == k.PAD_ATTRIB_PTH for pad in pads.values())
assert len({rail for rail in [main,soil,leak,logic,ground]}) == 5
assert abs(k.ToMM(parts["J6"].GetPosition().y - parts["J7"].GetPosition().y) - 25.4) < 0.001
for net,width in [(input_5v,.8),(fused,.8),(main,.8),(dev,.8),(ground,.8),(logic,.5),(soil,.5),(leak,.5)]:
    segments=[t for t in board.GetTracks() if not isinstance(t,k.PCB_VIA) and t.GetNetname()==net]
    assert segments and all(t.GetWidth() >= k.FromMM(width) for t in segments), net
same("J6.10","R30.1")
same("R30.2","J15.5")
same("J6.11","J15.6")
same("J7.18","J15.7")
bank = [parts[f"J{i}"] for i in range(1, 5)]
assert len({part.GetPosition().x for part in bank}) == 1
assert all(a.GetPosition().y < b.GetPosition().y for a,b in zip(bank,bank[1:]))
assert all("Horizontal" in part.GetFPIDAsString() and part.GetOrientationDegrees() == -90 for part in bank)
for rail in [input_5v, fused, main, dev, logic, soil, leak]:
    tracks = [t for t in board.GetTracks() if not isinstance(t,k.PCB_VIA) and t.GetNetname()==rail]
    assert tracks and any(t.GetLength() > k.FromMM(1) for t in tracks)
    widths = sorted({round(k.ToMM(t.GetWidth()),3) for t in tracks})
    print(rail, "larguras em mm", widths)
drc = json.loads((directory/"drc.json").read_text(encoding="utf-8-sig"))
erc = json.loads((directory/"erc.json").read_text(encoding="utf-8-sig"))
assert not any(drc[field] for field in ["violations","unconnected_items","schematic_parity"])
assert all(not sheet["violations"] for sheet in erc["sheets"])
print("Aprovado nos testes digitais de conectividade, ordem dos conectores, ERC e DRC.")

