import { managedCollection, metadataFromRecord } from '@/lib/managedContent';

const projectAliases = {
  balprada: 'balprada-ashram', 'balprada-furnishing': 'balprada-ashram', 'balprada-ashram': 'balprada-ashram',
  kairvi: 'kairvi-fort-resort', 'kairvi-fort': 'kairvi-fort-resort', 'kairvi-fort-resort': 'kairvi-fort-resort',
  oracle: 'oracle-hospital', 'oracle-hospital': 'oracle-hospital', 'oracle-eye-hospital': 'oracle-hospital',
  psdecor: 'ps-decor', 'ps-decor': 'ps-decor', pratha: 'pratha-healthcare', 'pratha-healthcare': 'pratha-healthcare',
  jigyasa: 'jigyasa-hospital', 'jigyasa-hospital': 'jigyasa-hospital', mtboss: 'mt-boss', 'mt-boss': 'mt-boss',
  'kd-goi': 'kdgoi', kdgoi: 'kdgoi', buyzaar: 'buyzaar', 'jyoti-hydraulic': 'jyoti-hydraulic', jyoti: 'jyoti-hydraulic',
  vasterior: 'vasterior', herbsfox: 'herbsfox', 'alluring-glimpses': 'alluring-glimpses',
};

export async function generateMetadata({ params }) {
  const projects = await managedCollection('lib/projectsData', 'projectRecords');
  const slug = projectAliases[params?.slug] || params?.slug;
  const project = projects.find(item => item.slug === slug);
  return project ? metadataFromRecord(project, 'Zentrix Infotech Projects') : {};
}

export default function ProjectDetailLayout({ children }) {
  return children;
}
