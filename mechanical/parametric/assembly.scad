// Smart Garden r0.1. Reservas de embalagem, em milímetros.
// Atualizar o JSON e executar node tools/generate.mjs para sincronizar.
include <dimensions.generated.scad>

mode = "assembly"; // [assembly,exploded,section]
display_height = shownHeight;
$fn = 72;

shell = [0.90, 0.89, 0.83];
dark = [0.15, 0.20, 0.18];
sage = [0.37, 0.47, 0.40];
metal = [0.21, 0.27, 0.24];
spill_color = [0.27, 0.58, 0.71, 0.57];
explode = mode == "exploded";
section = mode == "section";
panel_width = (width - 2 * panelMargin - (facePanels - 1) * panelGap) / facePanels;
tray_outer = [trayInner[0] + 2 * trayWall, trayInner[1] + 2 * trayWall, trayInner[2] + trayWall];

assert(display_height >= minHeight && display_height <= maxHeight);
assert(panel_width <= designPrintEnvelope[0] && panelHeight <= designPrintEnvelope[1]);

module box_at(position, size, pigment) {
    color(pigment) translate(position) cube(size);
}

module open_bin(position, outer, wall, pigment) {
    color(pigment) translate(position) difference() {
        cube(outer);
        translate([wall, wall, wall])
            cube([outer[0] - 2 * wall, outer[1] - 2 * wall, outer[2]]);
    }
}

module commercial_reservation(bay, actual, pigment, offset) {
    nominal = [bay[3], bay[4], bay[5]];
    part_size = is_undef(actual) ? nominal : actual;
    assert(part_size[0] <= nominal[0] && part_size[1] <= nominal[1] && part_size[2] <= nominal[2],
        "Componente comercial excede a reserva. Revisar a montagem.");
    box_at([bay[0], bay[1] + offset, bay[2]], part_size, pigment);
}

module pot_reservation(x, z) {
    top = is_undef(measuredPotTopDiameter) ? potReserveTopDiameter : measuredPotTopDiameter;
    bottom = is_undef(measuredPotBottomDiameter) ? potReserveBottomDiameter : measuredPotBottomDiameter;
    height = is_undef(measuredPotHeight) ? potReserveHeight : measuredPotHeight;
    assert(max(top, bottom) <= potReserveTopDiameter && height <= potReserveHeight);
    color(shell) translate([x, potCenterY, z]) difference() {
        cylinder(h=height, d1=bottom, d2=top);
        translate([0, 0, 5]) cylinder(h=height, d1=bottom-9, d2=top-9);
    }
}

module chassis() {
    for (left = [panelMargin, width - panelMargin - profileReserve])
        box_at([left, 18, 12], [profileReserve, depth-36, profileReserve], metal);
    for (rear = [25, depth - 25 - profileReserve])
        box_at([18, rear, 80], [width-36, profileReserve, 10], metal);
    for (left = [rearPostInset, width-rearPostInset-profileReserve])
        box_at([left, rearPostY, 13], [profileReserve, profileReserve, maxHeight - 13], metal);
    for (left = [29, width-65], rear = [28, depth-57])
        box_at([left, rear, 0], [36, 29, 13], dark);
}

module enclosure() {
    open_bin([trayX, trayY, trayZ - (explode ? 34 : 0)], tray_outer, trayWall, spill_color);
    commercial_reservation(cleanBay, measuredCleanTankEnvelope, [0.26, 0.51, 0.57, 0.77], explode ? -62 : 0);
    commercial_reservation(drainBay, measuredDrainTankEnvelope, [0.55, 0.61, 0.38, 0.77], explode ? -62 : 0);
    commercial_reservation(dryBay, undef, [0.19, 0.23, 0.22, 0.9], explode ? 60 : 0);
    box_at([dryBay[0]-9, 20, 80], [5, depth-40, baseHeight-80], dark);
    if (!section)
        for (index = [0 : facePanels-1])
            box_at([panelMargin + index*(panel_width+panelGap), explode ? -112 : 4, 39],
                [panel_width, panelThickness, panelHeight], shell);
    if (!section)
        translate([0, 0, explode ? 62 : 0])
        color(sage) difference() {
            translate([4, 4, baseHeight-18]) cube([width-8, depth-8, 18]);
            for (x = potCenters)
                translate([x, potCenterY, baseHeight-19]) cylinder(h=20, d=90);
        }
}

module drainage() {
    channel_z = baseHeight - 34 + (explode ? 44 : 0);
    pigment = [0.35, 0.56, 0.60, 0.88];
    for (edge = [channelLeftX, channelRightX]) {
        is_left = edge < channelOutletX;
        run = abs(edge - channelOutletX) - channelDropSlot/2;
        slope = atan(channelGrade) * (is_left ? 1 : -1);
        length = run / cos(slope);
        translate([is_left ? edge : channelOutletX+channelDropSlot/2, 110, channel_z + (is_left ? run*channelGrade : 0)])
            rotate([0, slope, 0]) {
                box_at([0, 0, 0], [length, 80, 3], pigment);
                for (y = [0, 77])
                    box_at([0, y, 3], [length, 3, 9], pigment);
                box_at([is_left ? 0 : length-3, 3, 3], [3, 74, 9], pigment);
            }
    }
}

module lamp() {
    reserve = is_undef(measuredLedEnvelope)
        ? [width - 2*rearPostInset, lampReserveDepth, lampReserveHeight] : measuredLedEnvelope;
    assert(reserve[0] <= width && reserve[1] <= depth && reserve[2] <= lampReserveHeight);
    z = display_height - reserve[2] + (explode ? 55 : 0);
    for (left = [rearPostInset, width-rearPostInset-profileReserve])
        box_at([left, potCenterY, z], [profileReserve, rearPostY+profileReserve-potCenterY, 12], metal);
    box_at([(width-reserve[0])/2, potCenterY-reserve[1]/2, z], reserve, dark);
    box_at([(width-reserve[0])/2+9, potCenterY-reserve[1]/2+12, z-2],
        [reserve[0]-18, reserve[1]-24, 2], [1, 0.94, 0.70]);
}

chassis();
enclosure();
drainage();
for (x = potCenters)
    pot_reservation(x, baseHeight + (explode ? 130 : 0));
lamp();
