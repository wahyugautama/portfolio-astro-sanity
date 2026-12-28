import {useState} from 'react'
import {
  defineArrayMember,
  defineField,
  defineType,
  insert,
  setIfMissing,
  useClient,
  type ArrayOfObjectsInputProps,
} from 'sanity'

const publishedProjects = `*[_type == "project" && defined(slug.current) &&
  !(_id in path("drafts.**")) && !(_id in path("versions.**"))]`

function ProjectSequenceInput(props: ArrayOfObjectsInputProps) {
  const client = useClient({apiVersion: '2024-01-01'})
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('')

  async function addPublishedProjects() {
    setLoading(true)
    setStatus('')
    try {
      const ordering = props.value?.length ? '_createdAt asc, _id asc' : 'year desc, _createdAt desc, _id asc'
      const ids = await client.withConfig({perspective: 'published', useCdn: false})
        .fetch<string[]>(`${publishedProjects} | order(${ordering})._id`)
      const listed = new Set(props.value?.map((item) => '_ref' in item ? item._ref : undefined))
      const additions = ids.filter((id) => !listed.has(id)).map((id) => ({
        _type: 'reference',
        _key: id,
        _ref: id,
        _weak: true,
      }))
      if (additions.length) {
        props.onChange([setIfMissing([]), insert(additions, 'after', [-1])])
      } else {
        setStatus('All published projects are already listed.')
      }
    } catch {
      setStatus('Could not load published projects. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {props.renderDefault(props)}
      {!props.readOnly && (
        <button type="button" disabled={loading} onClick={addPublishedProjects}>
          {props.value?.length ? 'Add new published projects' : 'Load current homepage order'}
        </button>
      )}
      <span role="status">{status}</span>
    </>
  )
}

export const homepageProjectSequence = defineType({
  name: 'homepageProjectSequence',
  title: 'Homepage Project Order',
  type: 'document',
  fields: [
    defineField({
      name: 'projects',
      title: 'Projects',
      description: 'Load the current order, drag projects into place, then publish. New projects appear at the end of the homepage automatically. Add them here when you want to move them.',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'project'}], weak: true})],
      options: {sortable: true},
      components: {input: ProjectSequenceInput},
      validation: (rule) => rule.unique(),
    }),
  ],
  preview: {prepare: () => ({title: 'Homepage Project Order'})},
})
