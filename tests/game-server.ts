// Runs in the website's server before everything else. What it asks the game's server for, whose address isn't a setting,
// goes to the stand-in for the API too. So tests need no connection to anywhere.
const fetchAnything = globalThis.fetch;
const standIn = process.env["API_URL"] ?? "";

globalThis.fetch = (address, options) =>
  fetchAnything(
    typeof address === "string" ? address.replace("https://c.akatsuki.gg", standIn) : address,
    options,
  );
