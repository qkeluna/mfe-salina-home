export type LanguageProps = {
  label: string;
  value: string;
};

export type SelectedLanguage = {
  index?: number;
} & LanguageProps;

export type RenderLanguageProps = {
  index: number;
  firstLetter?: string;
} & LanguageProps;
