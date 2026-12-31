import { buildProject } from 'eslint-decision';
export function buildProjectConfig(subject) {
    return [...buildProject(subject).config];
}
