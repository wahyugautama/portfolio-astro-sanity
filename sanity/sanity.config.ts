import { defineConfig } from "sanity";
import { deskTool } from "sanity/desk";
import { visionTool } from "@sanity/vision";
import { documentInternationalization } from "@sanity/document-internationalization";
import schemas from "./schemas";

export default defineConfig({
  name: "default",
  title: "Sanity Studio",

  projectId: process.env.SANITY_PROJECT_ID!,
  dataset: process.env.SANITY_DATASET!,

  plugins: [
    deskTool(),
    visionTool(),
    documentInternationalization({
      supportedLanguages: [
        { id: "en", title: "English" },
        { id: "id", title: "Indonesia" },
      ],
      schemaTypes: ["post", "project"],
    }),
  ],

  schema: { types: schemas },
});
