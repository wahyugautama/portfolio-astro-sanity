import {defineConfig} from 'sanity'
import {structureTool, type StructureResolver} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'

const structure: StructureResolver = S =>
  S.list()
    .title('Content')
    .items([
      S.documentTypeListItem('project').title('Projects'),
      S.listItem()
        .title('Homepage Project Order')
        .id('homepageProjectSequence')
        .child(S.document().schemaType('homepageProjectSequence').documentId('homepageProjectSequence')),
    ])

export default defineConfig({
  name: 'default',
  title: 'Website Portfolio',

  projectId: 'afu5jgjq',
  dataset: 'portfolio',

  plugins: [structureTool({structure}), visionTool()],

  document: {
    newDocumentOptions: (prev, {creationContext}) => {
      if (creationContext.type === 'global') {
        return prev.filter(({templateId}) => templateId === 'project')
      }
      return prev
    },
  },

  schema: {
    types: schemaTypes,
  },
})
