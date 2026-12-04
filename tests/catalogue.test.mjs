import { test } from "node:test";
import assert from "node:assert/strict";
import {
  products,
  resolveVariant,
  componentGroups,
  compatibility,
  getBuild,
  cartTotals,
} from "../src/data.js";

test("every offered variant has consistent pricing and configuration", () => {
  for (const product of products) {
    for (const option of product.variants) {
      const variant = resolveVariant(product.id, option.id);
      assert(
        variant.original >= variant.price,
        variant.name + " has a negative saving",
      );
      assert.equal(variant.specifications.Configuration, variant.spec);
      assert.equal(variant.cartKey, product.id + ":" + option.id);
      assert.equal(
        variant.price - product.price,
        variant.original - product.original,
      );
    }
  }
});

test("all 256 supported PC configurations accept their known RAM and storage specifications", () => {
  for (let combination = 0; combination < 256; combination++) {
    const choices = Object.fromEntries(
      componentGroups.map((group, index) => [
        group.id,
        group.options[(combination >> index) & 1].id,
      ]),
    );
    const result = compatibility(choices);
    assert.deepEqual(result.issues, [], JSON.stringify(choices));
    assert.equal(getBuild(choices).length, 8);
    assert(result.unknown.some((message) => message.includes("BIOS")));
    assert(result.unknown.some((message) => message.includes("GPU clearance")));
    assert(result.recommended >= (choices.gpu === "c2-1" ? 650 : 550));
  }
});

test("checkout amounts include the selected variant, quantity, coupon eligibility and delivery", () => {
  const expanded = { ...resolveVariant("p13", "expanded"), qty: 2 };
  const totals = cartTotals([expanded], "NEXORA10");
  assert.equal(totals.subtotal, expanded.price * 2);
  assert.equal(totals.discount, Math.round(totals.subtotal * 10) / 100);
  assert.equal(
    cartTotals([expanded], "NEXORA10", { hasOrdered: true }).discount,
    0,
  );
  const accessory = { ...resolveVariant("p20"), qty: 1 };
  assert.equal(cartTotals([accessory], "", { express: true }).delivery, 199);
});
