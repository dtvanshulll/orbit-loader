/*!
 * catalog/block-groups.js — THE BLOCK TAXONOMY (supergroup layer).
 *
 * Blocks carry their own free-form `category` (Dashboard, Pricing, …) —
 * 92 of them, 64 holding exactly one block. That is fine as data but
 * unusable as navigation: the Blocks rail rendered 92 equally-weighted
 * rows, and a 10-member category read the same as a singleton. This file
 * is the layer above the category: one supergroup per category, chosen by
 * what the block is FOR, never by how it looks — the same rule
 * catalog/groups.js applies to styles, and the same authoring discipline:
 * grouping is deliberately authored here, never auto-generated.
 *
 * Consumed by the playground's Blocks rail (pg-groups.js builds one
 * collapsible facet per supergroup) and by the MCP server (search filter
 * + listing). Enforced by scripts/check-block-groups.js, which fails the
 * build if a category is unmapped, mapped twice, or mapped to a category
 * no config uses.
 *
 * Load order: a plain script, loaded after catalog/groups.js and before
 * the pg-* modules.
 */
(function (global) {
  "use strict";

  var BLOCK_GROUPS = [
    {
      id: "auth-access",
      label: "Authentication & Access",
      icon: "pointer",
      note: "signing in, signing up, getting in",
      categories: ["Authentication", "Onboarding", "Security"]
    },
    {
      id: "commerce",
      label: "Commerce & Payments",
      icon: "pointer",
      note: "pricing, paying and the order afterwards",
      categories: ["Pricing", "Checkout", "Shopping Cart", "Billing",
        "Order History", "Product", "Product Card"]
    },
    {
      id: "dashboards",
      label: "Dashboards & Data",
      icon: "table",
      note: "numbers on screens, lists that hold still",
      categories: ["Chart Card", "Data Table", "Stats", "Reports",
        "Leaderboard", "Dashboard", "List"]
    },
    {
      id: "forms-feedback",
      label: "Forms & Feedback Collection",
      icon: "form",
      note: "asking and answering",
      categories: ["Form", "Stepper", "Checklist", "Poll", "Rating", "Feedback"]
    },
    {
      id: "nav-shell",
      label: "Navigation & Shell",
      icon: "compass",
      note: "the frame around the page",
      categories: ["Navbar", "Sidebar", "Breadcrumbs", "Pagination", "Menu",
        "Application Shell", "Footer"]
    },
    {
      id: "marketing",
      label: "Marketing & Landing",
      icon: "sparkles",
      note: "the page a visitor arrives on",
      categories: ["Hero", "Feature Grid", "Bento", "FAQ", "Contact"]
    },
    {
      id: "social-proof",
      label: "Social Proof & Community",
      icon: "activity",
      note: "other people vouching",
      categories: ["Testimonial", "Social Proof", "Social", "Team", "Case Study"]
    },
    {
      id: "messaging",
      label: "Messaging & Communication",
      icon: "layers",
      note: "people talking to people",
      categories: ["Chat", "Inbox", "Forum", "AI Assistant", "Annotation"]
    },
    {
      id: "content-media",
      label: "Content & Media",
      icon: "image",
      note: "pictures, video and long text",
      categories: ["Gallery", "Media", "Video Player", "Audio Player",
        "Music", "Article"]
    },
    {
      id: "status-system",
      label: "Status & System States",
      icon: "activity",
      note: "empty, broken, done, changed",
      categories: ["Empty State", "Error Pages", "Status", "Confirmation",
        "Changelog"]
    },
    {
      id: "search-discovery",
      label: "Search & Discovery",
      icon: "sliders",
      note: "finding things",
      categories: ["Search", "Listings", "Maps"]
    },
    {
      id: "settings-account",
      label: "Settings & Account",
      icon: "sliders",
      note: "the account and its dials",
      categories: ["Settings", "Profile", "Customers", "Contacts", "Integrations"]
    },
    {
      id: "scheduling",
      label: "Scheduling & Events",
      icon: "calendar",
      note: "time, booked",
      categories: ["Calendar", "Schedule", "Booking", "Events", "Programme"]
    },
    {
      id: "files-uploads",
      label: "Files & Uploads",
      icon: "download",
      note: "moving files in and out",
      categories: ["Upload", "File Manager", "Download"]
    },
    {
      id: "utility-misc",
      label: "Utility & Misc",
      icon: "panels",
      note: "everything else, deliberately",
      categories: ["Developer", "Styleguide", "Legal", "Privacy", "Help",
        "Jobs", "Fundraising", "Newsletter", "Kanban", "Issue List",
        "Recording", "Detail Page", "Activity", "About", "Education",
        "Services", "Finance", "Wallet", "Banners & Toasts", "Button"]
    }
  ];

  var byCategory = {};
  for (var g = 0; g < BLOCK_GROUPS.length; g++) {
    var group = BLOCK_GROUPS[g];
    for (var c = 0; c < group.categories.length; c++) {
      byCategory[group.categories[c]] = group.id;
    }
  }

  /** The supergroup id for a block category, or "" when unmapped. */
  function groupOf(category) {
    return byCategory[category] || "";
  }

  /** The supergroup object for a category, or null. */
  function groupFor(category) {
    var id = groupOf(category);
    for (var g = 0; g < BLOCK_GROUPS.length; g++) {
      if (BLOCK_GROUPS[g].id === id) return BLOCK_GROUPS[g];
    }
    return null;
  }

  var api = {
    BLOCK_GROUPS: BLOCK_GROUPS,
    groupOf: groupOf,
    groupFor: groupFor,
    byCategory: byCategory
  };
  global.TraceLoopBlockGroups = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : this);
