/* eslint-disable react/no-array-index-key */
import Heading from '@/components/customs/Typography/Heading';
import List from '@/components/customs/ListItem/List';
import ListElement, {
  getClasses,
} from '@/components/customs/ListItem/ListElement';
import {
  termsOfServiceLang,
  SectionContent,
} from '@/lib/lang/termsOfServiceLang';
import '../../styles/CustomRomanList.css';

const TermsOfService = () => {
  const emailRegex = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;
  const urlRegex = /\b(https?:\/\/)?(ai\.salina\.app\/privacy-policy)\b/g;

  const renderContent = (content: SectionContent) => {
    const renderParagraph = (text: string) => {
      let lastIndex = 0;
      const parts = [];
      const combinedRegex = new RegExp(
        `${emailRegex.source}|${urlRegex.source}`,
        'g',
      );

      let match = combinedRegex.exec(text);
      while (match !== null) {
        if (lastIndex < match.index) {
          parts.push(text.slice(lastIndex, match.index));
        }
        parts.push(match[0]);
        lastIndex = combinedRegex.lastIndex;
        match = combinedRegex.exec(text);
      }

      if (lastIndex < text.length) {
        parts.push(text.slice(lastIndex));
      }

      return parts.map((part, index) => {
        // highlight send to mail
        if (emailRegex.test(part)) {
          return (
            <a className="font-bold" href={`mailto:${part}`} key={index}>
              {part}
            </a>
          );
        }
        // highlight privacy policy link
        if (urlRegex.test(part)) {
          const href = part.startsWith('http') ? part : `https://${part}`;
          return (
            <a
              className="font-bold"
              href={href}
              key={index}
              target="_blank"
              rel="noopener noreferrer"
            >
              {part}
            </a>
          );
        }
        return part;
      });
    };

    switch (content.type) {
      case 'paragraph':
        return (
          <p className={getClasses('paragraph')}>
            {renderParagraph(content.content)}
          </p>
        );
      case 'ordered-list':
        return (
          <List type={content.listType} className={getClasses('list')}>
            {content.items.map((item, index) => (
              <ListElement key={index} title={item.title}>
                {item.content}
                {item.subItems && (
                  <List
                    type={item.listType || '1'}
                    className="ml-5 font-semibold"
                  >
                    {item.subItems.map((subItem, subIndex) => (
                      <ListElement key={subIndex} title={subItem.title}>
                        {subItem.content}
                        {subItem.subItems && (
                          <List
                            type={subItem.listType || '1'}
                            className="ml-5 font-semibold"
                          >
                            {subItem.subItems.map((subSubItem, subSubIndex) => (
                              <ListElement
                                key={subSubIndex}
                                title={subSubItem.title}
                              >
                                {subSubItem.content}
                              </ListElement>
                            ))}
                          </List>
                        )}
                      </ListElement>
                    ))}
                  </List>
                )}
              </ListElement>
            ))}
          </List>
        );
      default:
        return null;
    }
  };

  return (
    <div className="scrollbar flex h-full w-full justify-center overflow-y-auto rounded-lg bg-input-and-foreground-main px-10 py-10 min-[850px]:py-20">
      <div className="w-full max-w-none text-text-paragraph min-[850px]:max-w-[50%]">
        <Heading className="mb-8 font-bold" level={2}>
          {termsOfServiceLang.title}
        </Heading>

        <p className="mb-8">
          Last Updated:{' '}
          <span className="font-bold">{termsOfServiceLang.lastUpdated}</span>
        </p>

        <ol className="custom-roman-list text-2xl">
          {termsOfServiceLang.sections.map((section) => (
            <li
              key={section.id}
              id={section.id}
              className="custom-li font-semibold"
            >
              <div className="py-2">
                <span className="text-2xl font-semibold">{section.title}</span>
                <span className="font-normal">
                  {section.content.map((content, contentIndex) => (
                    <div key={contentIndex}>{renderContent(content)}</div>
                  ))}
                </span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
};

export default TermsOfService;
