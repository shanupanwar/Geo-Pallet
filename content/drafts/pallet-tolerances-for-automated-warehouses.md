---
title: A Pallet Can Pass Receiving and Still Fail Your AS/RS
seoTitle: Pallet Tolerances for Automated Warehouses and AS/RS
description: >-
  Why pallets that look fine at the dock still cause conveyor and AS/RS faults,
  which defects stop automation, and how to put tolerances on your PO.
date: '2026-11-30T09:00:00'
categorySlug: technology-design-automation
image: /wp-content/uploads/2026/04/new-wooden-pallet-top-view.jpeg
imageAlt: 'New wooden pallet seen from above, showing evenly spaced deck boards'
takeaways:
  - >-
    Automated systems react to small pallet variations that people on the floor
    never notice.
  - >-
    Most automation stops come from a few repeat defects, such as raised nails,
    overhanging boards or bottom boards that are out of place.
  - >-
    Tolerances only help if they are written on the purchase order and the
    pallet drawing.
  - >-
    Measure the pallets that cause faults before tightening every tolerance;
    tighter than needed only adds cost.
video: RznO46fOIYs
videoTitle: Automated pallet production on our new nailing line
faq:
  - q: Why does our conveyor reject pallets that look fine to the receiving team?
    a: >-
      Receiving usually checks whether a pallet is safe and usable. A conveyor
      or AS/RS checks exact size, squareness, flat bottom boards and clear fork
      openings. A pallet can pass a visual check and still be a few millimetres
      out where the machine measures it.
  - q: What pallet defects cause the most automation stops?
    a: >-
      Raised nail heads, boards that overhang the pallet edge, broken or missing
      bottom boards, pallets that are out of square, and bottom boards that are
      not flat. Damage to the lead board where forks enter is also common.
  - q: Should we tighten every pallet tolerance for our automated warehouse?
    a: >-
      No. Tighter tolerances cost more to build and inspect. Measure the pallets
      that actually cause faults, find which dimensions matter to your
      equipment, and tighten only those.
  - q: Can recycled pallets be used in an automated system?
    a: >-
      Sometimes, if the grade and repair standard are written to suit the
      equipment. Mixed repairs and board sizes make recycled pallets less
      consistent, so test them on your own line before switching a full program.
  - q: What should we give a pallet supplier for an automated application?
    a: >-
      The equipment maker's pallet requirements, a drawing with dimensions and
      tolerances, the bottom-board layout, how the pallet travels (conveyor
      direction, chain or roller), and a few photos of pallets that caused
      faults.
audience: 'Automation, maintenance and warehouse managers'
updated: '2026-11-30T10:00:00'
checklist:
  - Collect the pallets that caused faults for one or two weeks.
  - 'Measure length, width, both diagonals and bottom-board positions.'
  - Get the pallet requirements from your equipment maker.
  - Add a drawing with tolerances to every RFQ and purchase order.
  - >-
    List what is never allowed: raised nails, overhanging boards, missing bottom
    boards.
  - Check what changed on the floor before blaming the pallet.
---

An automated warehouse is built to move pallets without people touching them. That is exactly why it is less forgiving than a forklift driver.

A driver sees a board sticking out, adjusts the forks and carries on. A conveyor, shuttle or stacker crane cannot adjust. If the pallet is outside what the system expects, it stops, rejects the load or sends it to a rework lane. One stop looks small. A few stops every shift can take away a large part of the throughput the automation was bought to deliver.

## Why a pallet can pass Receiving and still fail the system

Receiving and automation ask different questions.

Receiving usually asks: is this pallet safe, is it the right type, and is it in decent condition? That is a visual check, and it should be.

An automated system asks narrower questions, every single time:

- Is the pallet the exact length and width the system expects?
- Is it square, or is one corner longer than the other?
- Are the bottom boards flat and in the right place for the rollers or chains?
- Is anything sticking out: a nail head, a split board, an overhanging deck board?
- Are the fork or tine openings clear and at the right height?

A pallet that is a few millimetres out of square, or that has one nail head standing proud, can look perfectly fine to a person and still trigger a fault. If Receiving and the automation team are using different definitions of a "good pallet", rejects are guaranteed.

## The defects that actually stop automation

Not every defect matters to every system. In most automated warehouses, a short list causes most of the trouble:

- **Raised nails.** A nail head standing above the board can catch on rollers, guides or the load above it.
- **Overhanging or loose boards.** A board that sticks past the pallet edge can trip a sensor or jam against a guide rail.
- **Bottom boards out of position.** Chain conveyors and rollers need the bottom boards where the system expects them. A missing or shifted board can make the pallet tilt or stall.
- **Out-of-square pallets.** A pallet that is not square can drift sideways on a conveyor or fail a size check at the entry station.
- **Damaged lead boards.** Repeated fork hits on the same board are one of the most common sources of broken boards and loose nails.

The useful step is to find out which of these your own equipment is reacting to. Ask the maintenance team for the fault log and the pallets that were pulled out. Patterns show up quickly.

## Measure first, then decide on tolerances

When automation keeps stopping, it is tempting to demand tighter tolerances on everything. That usually raises the pallet price without fixing the problem.

A better approach:

1. **Collect the rejected pallets** for a week or two, and keep a few good ones for comparison.
2. **Measure them** in the same places: overall length and width, both diagonals (to check squareness), board positions and the height of the fork openings.
3. **Compare the measurements with the equipment maker's pallet requirements.** Most automated systems come with a pallet specification. Many plants never send it to their pallet supplier.
4. **Tighten only the dimensions that matter.** If the system only cares about bottom-board position and squareness, those are the two tolerances worth paying for.

If a small number of pallets are causing most of the rejects, it is often a supplier consistency issue. If almost all pallets are close to the limit, the specification itself may need to change.

## Put the tolerances where they count: on the purchase order

This is where many programs break down. The automation project team knows the pallet requirements. Procurement buys pallets with a description such as "48 × 40 stringer pallet, 4-way". The supplier builds what the purchase order says.

To close that gap:

- Attach a **pallet drawing** with dimensions and tolerances to every RFQ and purchase order.
- Include the **bottom-board layout**, since that is what conveyors and chains depend on.
- State **what is not allowed**: raised nails, overhanging boards, missing bottom boards.
- Agree how the supplier will **check** those points before shipping.

When the specification travels with the order, every supplier is pricing and building the same pallet.

## When the pallet is not the real problem

Sometimes the pallet is fine and something else has changed:

- **A new forklift or different fork length** can start damaging lead boards that were never damaged before.
- **An automation upgrade** can tighten what the system accepts without anyone telling Purchasing.
- **A second production line** may have different guides or conveyor widths than the first.

If rejects jump suddenly while the pallet supplier and specification have not changed, look at what changed on the floor first.

## Choosing pallets for an automated operation

New pallets built on a consistent production line are usually the most predictable choice for automation, because every pallet starts from the same lumber sizes and the same nailing pattern. Recycled pallets can work in some systems, but mixed repairs and board sizes make them less consistent, so they should be tested on your own equipment before you change a whole program.

At Geo Pallet, we build new, recycled and custom pallets in Surrey and Langley. If your automated system keeps stopping on pallets (see also [why the same pallets keep breaking](/repeated-pallet-damage-root-cause/)), send us your equipment's pallet requirements and a few photos of the pallets that caused faults. We can build to a drawing and help you work out which dimensions actually need to be tight.
