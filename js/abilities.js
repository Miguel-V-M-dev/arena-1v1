// js/abilities.js — registro dos comportamentos usados pelas configurações ("type")
import { melee, combo, lunge } from './abilities/melee.js';
import { projectile, beam, storm, charged, sustain } from './abilities/ranged.js';
import { heal, shield, buff } from './abilities/support.js';
import { pulse, vortex, scrapstorm } from './abilities/control.js';

export const ABILITIES = Object.freeze({ melee, combo, lunge, projectile, beam, storm, charged, heal, shield, buff, pulse, vortex, sustain, scrapstorm });
