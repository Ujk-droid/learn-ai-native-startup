// The one tool. The model cannot know a business's categories, so it has to ask.
// All data is made up.
const CHARTS: Record<string, string[]> = {
  "sunrise-bakery": [
    "Ingredients (flour, sugar, dairy)",
    "Packaging",
    "Rent",
    "Utilities",
    "Staff wages",
    "Equipment and repairs",
    "Delivery and fuel",
    "Sales income",
  ],
};

// What the model is told about the tool: its name, its purpose and its input.
export const lookupCategoriesDeclaration = {
  name: "lookupCategories",
  description: "Returns the bookkeeping categories (chart of accounts) of one business.",
  parameters: {
    type: "object",
    properties: { businessId: { type: "string", description: "For example: sunrise-bakery" } },
    required: ["businessId"],
  },
};

// What our code runs when the model asks. An unknown id gets a clear error,
// not an empty list, so the model cannot mistake "not found" for "no categories".
export function lookupCategories(args: Record<string, unknown>): Record<string, unknown> {
  const id = String(args.businessId);
  const categories = Object.hasOwn(CHARTS, id) ? CHARTS[id] : undefined;
  return categories
    ? { categories }
    : { error: `Unknown business "${id}"`, knownBusinesses: Object.keys(CHARTS) };
}
