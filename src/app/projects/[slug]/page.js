import { notFound } from 'next/navigation';
import { findProject, projectList } from '@/lib/projectLists';
import ProjectDetailTemplate from '@/components/projects/ProjectDetailTemplate';

const aliasMap = {
  balprada: 'balprada-ashram',
  'balprada-furnishing': 'balprada-ashram',
  'balprada-ashram': 'balprada-ashram',
  kairvi: 'kairvi-fort-resort',
  'kairvi-fort': 'kairvi-fort-resort',
  'kairvi-fort-resort': 'kairvi-fort-resort',
  oracle: 'oracle-hospital',
  'oracle-hospital': 'oracle-hospital',
  'oracle-eye-hospital': 'oracle-hospital',
  psdecor: 'ps-decor',
  'ps-decor': 'ps-decor',
  pratha: 'pratha-healthcare',
  'pratha-healthcare': 'pratha-healthcare',
  jigyasa: 'jigyasa-hospital',
  'jigyasa-hospital': 'jigyasa-hospital',
  mtboss: 'mt-boss',
  'mt-boss': 'mt-boss',
  'kd-goi': 'kdgoi',
  kdgoi: 'kdgoi',
  buyzaar: 'buyzaar',
  'jyoti-hydraulic': 'jyoti-hydraulic',
  jyoti: 'jyoti-hydraulic',
  vasterior: 'vasterior',
  herbsfox: 'herbsfox',
  'alluring-glimpses': 'alluring-glimpses',
};

export default async function ProjectDetail({ params }) {
  const slug = params.slug;
  const project = await findProject(Object.hasOwn(aliasMap,slug) ? aliasMap[slug] : slug, slug);
  if (!project) notFound();
  const {items} = await projectList(new URLSearchParams({exclude:project.slug,limit:'3'}));
  return <ProjectDetailTemplate project={project} otherProjects={items} />;
}
