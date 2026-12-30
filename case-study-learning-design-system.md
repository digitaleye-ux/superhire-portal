---
title: "Learning to build a design system by building one"
description: "My first design system, built while scaling SuperHire from one portal to three. The beginner mistakes I made, how I caught them, and how I handed the system to the developers."
date: 2026-12-27
status: "Draft — in progress"
role: "Product Designer"
skills: ["Design Systems", "Figma Variables", "Component Architecture", "Developer Handoff"]
---

# Learning to build a design system by building one

**SUPERHIRE • BOLT DESIGN SYSTEM**

> Draft in progress. Completed: TL;DR, Context, Problem, and Building the system. Still to come: Handoff, Results, and Learnings.

## TL;DR

<!-- Placeholder: write once the full arc is confirmed. Will summarize the jump from one portal to three, the first-timer mistakes, and the payoff for the developers. -->

## Context

### Scaling one brand across three portals.

We launched the Recruiter Portal first. There was no design system behind it. I designed every screen myself, turned the pieces into components, handed them to the developers, and they coded each one into the product. It worked. We shipped.

## Problem

### Every new portal meant building the basics all over again.

Then it was time to build the Employer Portal, and I watched the developers start from scratch, rebuilding the same components they had already built once. That was the moment it landed for me, and for the team: without a shared system, every new portal meant paying the same bill again. We had a third portal coming, the Internal one. Three times the work, three chances to drift apart.

## Building the system

### Learning to build a system while building it.

This was my first time building a design system. I had never done it before and didn't know where to start, so I spent a lot of time studying first: what a design system even is, and how you build one. I pulled apart the mature systems to see how they were structured and maintained, Material, Apple's HIG, Uber, Airbnb, Shopify, and used what I learned to shape mine.

The early mistakes were the ones anyone starting out would make. The biggest was that I had no variables set up. I kept every property in my head and drew a separate instance for every button I needed, so the library ballooned into a wall of near-identical buttons. On top of that, managing all those instances, swapping icons, keeping everything coherent, felt like a mountain. And responsive layout defeated me early on. I didn't understand how it was supposed to work, so I couldn't make it behave.

The fixes came from two directions. When Figma shipped its variable features, I changed direction to take advantage of them and collapsed the wall of buttons into a single component driven by properties: four sizes, four container types, three variants, each with its full set of states. The responsive problem I solved the slow way, by studying until I actually understood it, then rebuilding the layouts with that understanding.

<!-- SCREENSHOT: Button sprawl (before)
     Capture: The full flat grid of individual button instances.
     Specs: 16:10, light mode, show the scale of the wall. -->

<!-- SCREENSHOT: Button component (after)
     Capture: The consolidated Button with Size, Container type, Variant, and State properties.
     Specs: 16:10, light mode, show the variant panel. -->

## Handoff

<!-- Placeholder: how I handed the system to the developers and collaborated with them. Needs user answers. -->

## Results

<!-- Placeholder: how the system benefited the developers and saved time. Needs user answers. -->

## Learnings

<!-- Placeholder: what building my first design system changed about how I work. Needs user answers. -->
