import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SalesTabs } from "../src/components/admin/sales/SalesTabs";
import { isKlymbAccount, salesManagerEmails } from "../src/lib/admin/access";

const read = (p: string) => readFileSync(p, "utf8");

test("Ads & sources, page and data, answer to the Klymb account alone", () => {
  assert.match(read("src/app/admin/(dashboard)/sales/sources/page.tsx"), /await requireKlymbAdmin\(\);\n/);
  assert.match(read("src/lib/admin/lead-sources.ts"), /if \(!\(await getKlymbAdmin\(\)\)\) return none;/);
  assert.equal(isKlymbAccount("klymbofficial@gmail.com"), true);
  for (const other of [...salesManagerEmails(undefined), "someone@gmail.com", "dev-admin@klymb.test", null]) assert.equal(isKlymbAccount(other), false);
});

test("the tab shows only for the Klymb account", () => {
  const tabs = (klymb?: boolean) => renderToStaticMarkup(createElement(SalesTabs, { current: "leads", klymb }));
  assert.match(tabs(true), /sales\/sources/);
  for (const other of [false, undefined]) {
    assert.doesNotMatch(tabs(other), /sales\/sources/);
    assert.match(tabs(other), /All leads/);
  }
});
