// tag-balance check for the MCP page (dev tool, run with node)
var fs = require("fs");
var s = fs.readFileSync("playground/mcp.html", "utf8");
["section", "details", "div", "ul", "main", "header", "footer", "button", "summary", "pre"].forEach(function (t) {
  var open = (s.match(new RegExp("<" + t + "(\\s|>)", "g")) || []).length;
  var close = (s.match(new RegExp("</" + t + ">", "g")) || []).length;
  if (open !== close) console.log("MISMATCH", t, open, close);
});
console.log("checked, length:", s.length);
