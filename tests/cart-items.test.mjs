import assert from "node:assert/strict";
import test from "node:test";
import { addCartItems } from "../src/lib/cart-items.js";

const tna5 = { id: "tna5-60ml", slug: "tna5-60ml", volume: "60ml", price: 18330, stock: 10 };
const ntz20 = { id: "ntz20", slug: "ntz20", volume: "30ml", price: 14460, stock: 2 };
const combination = [{ product: tna5, quantity: 1 }, { product: ntz20, quantity: 1 }];

test("adding a combination uses each selected size and increments existing lines", () => {
  const current = [{ ...ntz20, quantity: 1 }];
  const next = addCartItems(current, combination);
  assert.deepEqual(next.map(({ slug, volume, quantity }) => [slug, volume, quantity]), [
    ["ntz20", "30ml", 2], ["tna5-60ml", "60ml", 1],
  ]);
  assert.equal(current[0].quantity, 1);
});

test("a combination leaves the current cart untouched if its second item exceeds stock", () => {
  const current = [{ ...ntz20, quantity: 2 }];
  assert.equal(addCartItems(current, combination), null);
  assert.deepEqual(current, [{ ...ntz20, quantity: 2 }]);
});
