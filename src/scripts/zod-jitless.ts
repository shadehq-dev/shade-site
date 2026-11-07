/**
 * Zod without its compiled parsers (`jitless`), set before any schema is made: making an object schema, zod tries
 * `new Function` to see whether it may compile one, and the canvas's policy refuses that and logs a `script-src`
 * violation. The canvas script imports this first, before the code that brings zod in (`@shadestack/client/canvas`).
 */
import { config } from 'zod'

config({ jitless: true })
