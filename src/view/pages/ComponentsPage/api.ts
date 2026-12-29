import axios from 'axios';
import AppConfig from 'src/common/appConfig';

export interface EmailComponent {
  id: number;
  name: string;
  description: string;
  content: string;
  used_by: { app_name: string; event_name: string }[];
}

export interface ComponentPreview {
  app_name: string;
  event_name: string;
  subject?: string;
  content?: string;
  error?: string;
}

const url = () => `${AppConfig.serverDomain}/email`;

export const errorMessage = (error: any): string =>
  error?.response?.data?.error?.message || 'Something went wrong';

export const listComponents = (): Promise<EmailComponent[]> =>
  axios
    .get(`${url()}/include/template`)
    .then((response: any) => response.data.data.components);

export const createComponent = (
  name: string,
  content: string,
  description: string
) => axios.post(`${url()}/include/template`, { name, content, description });

export const deleteComponent = (id: number) =>
  axios.delete(`${url()}/include/template/${id}`);

/** Renders every email that uses the component, with the edited content. */
export const previewComponent = (
  id: number,
  content: string
): Promise<ComponentPreview[]> =>
  axios
    .post(`${url()}/template/preview`, { id, subject: 'subject', content })
    .then((response: any) => response.data.data.previews);

/** Core accepts this only after a preview of the component. */
export const saveComponent = (
  id: number,
  content: string,
  description: string
) =>
  axios.put(`${url()}/template`, {
    id,
    subject: 'subject',
    content,
    description,
  });
