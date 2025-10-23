/* eslint-disable react/no-array-index-key */
import { CheckCircle } from '@/assets/icons';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { allLanguage } from '@/lib/static/languages';
import {
  RenderLanguageProps,
  SelectedLanguage,
} from '@/lib/typings/ISelectedLanguage';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { useSampleVideoStore } from '@/zustand/stores/sampleVideoStore';
import { useSearchParams } from 'react-router-dom';

const LanguageDropdown = () => {
  const [, setSearchParams] = useSearchParams();
  const { selectedLanguage, setSelectedLanguage } = useSampleVideoStore([
    'selectedLanguage',
    'setSelectedLanguage',
  ]);
  const { theme } = useTheme();
  const languages = allLanguage as SelectedLanguage[];

  const sortedLanguages = languages
    .slice()
    .sort((a, b) => a.label.localeCompare(b.label)) as RenderLanguageProps[];

  const groupedByFirstLetter = sortedLanguages.reduce(
    (result, language) => {
      const firstLetter = language.label.charAt(0).toUpperCase();
      // eslint-disable-next-line no-param-reassign
      result[firstLetter] = [...(result[firstLetter] || []), language];
      return result;
    },
    {} as Record<string, RenderLanguageProps[]>,
  );

  const calculateColumns = () => {
    const totalLanguages = languages.length;
    const columns = Math.ceil(totalLanguages / 15);
    return columns;
  };

  const columnsArray: RenderLanguageProps[][] = Array.from(
    { length: calculateColumns() },
    () => [],
  );

  let columnIndex = 0;
  let languagesAdded = 0;

  Object.entries(groupedByFirstLetter).forEach(([firstLetter, group]) => {
    group.forEach((language, index) => {
      const languageWithIndex = {
        ...language,
        firstLetter,
        index,
      } as RenderLanguageProps & { firstLetter: string; index: number };

      columnsArray[columnIndex].push(languageWithIndex);
      languagesAdded += 1;

      if (languagesAdded === 15) {
        languagesAdded = 0;
        columnIndex += 1;
      }
    });
  });

  // eslint-disable-next-line @typescript-eslint/no-shadow
  return columnsArray.map((column, columnIndex) => (
    <div key={columnIndex} className="flex px-1">
      <div className="flex flex-col">
        {column.map((language) => {
          return (
            <DropdownMenuItem
              id={`${language.value}-item-column`}
              key={language.value}
              className={cn(
                'flex w-[120px] cursor-pointer flex-row rounded-lg px-2 py-1 text-sm focus:bg-card-hover',
                selectedLanguage === language.label &&
                  'bg-[#E8F3FF] text-black focus:bg-[#E8F3FF] focus:text-black',
                selectedLanguage === language.label &&
                  theme === 'dark' &&
                  'bg-card-hover text-white focus:bg-card-hover focus:text-white',
              )}
              onClick={() => {
                setSearchParams(
                  (prevParams) => {
                    prevParams.set('tl', language.value.toLocaleLowerCase());

                    return prevParams;
                  },
                  { replace: true },
                );
                setSelectedLanguage(language.label);
              }} // selectedPlatform
            >
              {language.index === 0 && (
                <span className="w-[20px] items-center pr-3 font-bold text-[#E05044]">
                  {language.firstLetter}
                </span>
              )}
              {language.index > 0 && (
                <span className="invisible w-[20px] pr-3 font-bold">
                  {language.firstLetter}
                </span>
              )}
              <div className="flex w-[90px] items-center justify-between">
                <span className="truncate">{language.label}</span>
                {selectedLanguage === language.label && (
                  <div className="items-end">
                    <CheckCircle
                      checkColor="rgb(34 197 94)"
                      className="ml-2 h-full w-4 text-green-500"
                    />
                  </div>
                )}
              </div>
            </DropdownMenuItem>
          );
        })}
      </div>
    </div>
  ));
};

export { LanguageDropdown };
