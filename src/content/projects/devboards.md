---
name: devboards
order: 3
description: Open FPGA development board initiative covering schematic design, component selection, PCB layout, and public hardware documentation.
tags: Hardware, PCB, Open Source
languages: C++
status: Active
difficulty: Intermediate
repo: UTOSS/UTOSS_devboard_rtl_2026
leads: Robert, Nishi
contributors: Julian Poon, Abhishek Nimalan, Apurva Agrawal, Janice (Nahyun) Ahn, Yuxuan
cardImage: /devboards-ascii.svg
techStack: KiCad, PCB Design, FPGA, Hardware Bring-up
---

# Devboards

This hardware track is designing an open FPGA development board that other students and teams can learn from, replicate, and eventually use for RTL prototyping.

## Current work

- Component and peripheral selection
- Clocking, power, and voltage planning
- Schematic capture and early layout work

## Current focus

- Reviewing the power tree and board architecture
- Completing schematic capture before layout
- Documenting decisions so the board can be replicated

## Open source approach

The team uses KiCad and plans to publish research notes, schematics, and board documentation as the design matures.

## Accomplishments

- Board architecture decided and peripherals selected
- Early schematic review completed, with layout in progress

## Join the team

Join the devboards team if you want practical experience in open hardware, from component selection and schematic capture to PCB layout and board bring-up. Beginners are welcome — the team documents as it goes so new members can pick up the work.
<!-- contributing -->
## Contributing

1. Take an issue. The ones with no dependencies are listed in
   [`.github/issues/README.md`](.github/issues/README.md).
2. Branch from `main`, then `tools/dev new ...` or edit an existing module.
3. Run `make all` until it is green.
4. Open a pull request that names the issue. CI must pass, and `wip` benches must
   be flipped to `ready`.
