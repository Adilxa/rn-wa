type TemplateVars = {
  name?: string;
  code?: string;
  order?: string;
  time?: string;
};

export function applyTemplate(template: string, vars: TemplateVars): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = vars[key as keyof TemplateVars];
    return value ?? match;
  });
}
