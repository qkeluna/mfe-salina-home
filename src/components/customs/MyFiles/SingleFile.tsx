/* eslint-disable no-underscore-dangle */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable @typescript-eslint/naming-convention */
import { Audio2, ChatBubbleIcon, ThreeVerticalDots } from '@/assets/icons';
import Move from '@/assets/icons/Move';
import { Button } from '@/components/ui';
import { SkeletonComponent } from '@/components/ui/skeleton';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { markDownElements } from '@/hooks/useMarkDown';
import { getVideoThumnailIDB } from '@/lib/helpers/localforagehelper';
import { getFileTypeIcon, videoFiles } from '@/lib/static/myFiles/fileType';
import { IFiles } from '@/lib/typings/IFile';
import { cn, getDateDistanceV1 } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { useWebSocket } from '@/providers/WebsocketProvider';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import useMyFilesStore from '@/zustand/stores/myFilesStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Img } from 'react-image';
import ReactMarkdown from 'react-markdown';
import { useMutation } from 'react-query';
import { useNavigate } from 'react-router';
import { useLocation, useParams } from 'react-router-dom';
import remarkGfm from 'remark-gfm';
import DropdownSort from '../DropdownSort/DropdownSort';
import FileMenus from './FileMenus';
import MoveToFolderModal from './MoveToFolderModal';
import ViewChatsModal from './ViewChatsModal';

type Props = { refetch: boolean; filesLenght?: number } & IFiles;

const SingleFile = (props: Props) => {
  const {
    file_type,
    file_name,
    date_created,
    date_updated,
    refetch,
    _id,
    transcription_data,
    description,
    thumbnail_sources,
    transcription_id,
    platform,
    filesLenght,
    user_total_chat_count,
    chat_rooms,
    foldered_by_user,
    is_default,
  } = props;

  const { pathname } = useLocation();
  const { folderIdPath } = useParams();
  const navigate = useNavigate();
  const { socket } = useWebSocket();
  const { isListLayout, setSingleFile, setCurrentFileId, multipleFileId } =
    useFileStore();

  const { selectedFiles, setSelectedFiles, addMyFilesModalOpen } =
    useMyFilesStore();

  const { setCurrentRoomId } = useChatroomStore();
  const {
    setShowDocumentChat,
    setShowPdfViewer,
    setModalConfig,
    setShowActivitySidebar,
  } = useMainStore([
    'setShowDocumentChat',
    'setShowPdfViewer',
    'setShowActivitySidebar',
    'setModalConfig',
  ]);
  const { setVideoLink } = transcribeStore(['setVideoLink']);
  const { createChatRoom, getInfiniteChatrooms } = bebotChatroomService();
  const { mutateAsync: createChatroomMutation } = useMutation(createChatRoom);

  const { theme } = useTheme();

  const [fetchChatRoomData] = useState(false);

  const isSelectedToAddFiles = selectedFiles.includes(_id!);

  const { data: chatRoomData, isLoading: isChatroomsLoading } =
    getInfiniteChatrooms({
      payload: { file_id: _id || '', limit: 10 },
      enabled: fetchChatRoomData,
    });

  const createChatRoomFn = async ({ file_id }: { file_id?: string }) => {
    const payload = {
      file_id,
    };

    try {
      const response = await createChatroomMutation({
        ...payload,
        platform: 'unified',
      });

      const roomId = response.data;

      setCurrentRoomId(roomId);
      setCurrentFileId(file_id!);

      navigate(
        `${MAIN_ROUTES.DOCUMENT.VIEW}/${MAIN_ROUTES.DOCUMENT.CHAT}?fileId=${_id}&rid=${roomId}`,
        {
          replace: true,
          // state: { prevPath: pathname, prevPathName: pathname },
        },
      );
      setVideoLink('');
    } catch (error) {
      console.error(error);
    }
  };
  const [thumbnail, setThumbnail] = useState<string>();
  const [isFromLocalFile, setIsFromLocalFile] = useState(false);

  const clickFile = () => {
    // console.log(file_type);
    if (videoFiles.includes(file_type!)) {
      if (isFromLocalFile) {
        navigate(
          `${MAIN_ROUTES.VIDEO_UPLOAD}/transcription?processId=${transcription_id}&fileId=${_id}`,
          {
            replace: true,
            state: { prevPath: pathname, prevPathName: pathname },
          },
        );

        socket.emit('join_room', transcription_id);
        return;
      }

      navigate(
        `${MAIN_ROUTES.VIDEO_UPLOAD}/transcription?processId=${transcription_id}&fileId=${_id}`,
        {
          replace: true,
          state: { prevPath: pathname, prevPathName: pathname },
        },
      );

      socket.emit('join_room', transcription_id);
      return;
    }

    if (chat_rooms.length === 0) {
      createChatRoomFn({ file_id: _id! });
    }
    if (chat_rooms.length === 1) {
      navigate(
        `${MAIN_ROUTES.DOCUMENT.VIEW}/${MAIN_ROUTES.DOCUMENT.CHAT}?fileId=${_id}&rid=${chat_rooms[0]._id}`,
        {
          replace: true,
          // state: { prevPath: pathname, prevPathName: pathname },
        },
      );
      return;
    }
    if (chat_rooms.length > 1) {
      navigate(
        `${MAIN_ROUTES.DOCUMENT.VIEW}/${MAIN_ROUTES.DOCUMENT.CHAT}?fileId=${_id}`,
        {
          replace: true,
          // state: { prevPath: pathname, prevPathName: pathname },
        },
      );
    }
  };

  const extractThumbnail = () => {
    if (file_type === 'youtube') {
      const url = transcription_data?.video_source;
      const regex = /(?:\?v=([^&]+)|\/shorts\/([^&]+))/;
      const match = url?.match(regex);
      const videoId = match ? match?.[1] ?? match?.[2] : '';

      return `http://i3.ytimg.com/vi/${videoId}/hqdefault.jpg`;
    }

    if (thumbnail_sources && platform === 'bebot') {
      return thumbnail_sources.large;
    }

    if (thumbnail_sources) {
      return thumbnail_sources.small;
    }

    return '';
  };

  const extractDescription = () => {
    if (description?.length !== 0) {
      const content = description?.[0]?.content!;
      const descriptionPattern = /\*\*Brief\*\*([\s\S]*)/g;
      const match = content.match(descriptionPattern);

      return match?.[0].replace(/\n/g, ' ').replace(/\*\*Brief\*\*/, '') || '';
    }

    return '';
  };

  type CardScoreType = {
    chats: number;
    max_chats: number;
    max_desc_line: number;
    min_desc_line: number;
    height_step: Number;
  };

  const getCardScore = ({
    chats,
    max_chats,
    max_desc_line,
    min_desc_line,
    height_step,
  }: CardScoreType) => {
    // # Ensure chats don't go below zero
    const determineNumberOfChats = Math.max(chats, 0);

    // # Calculate a score between 0 and 1 based on the number of chats relative to max
    const numberOfLinesPercentage =
      (determineNumberOfChats / max_chats) * max_desc_line;

    // # Quantize the score using round and multiplication
    const descriptionLines =
      Math.round(numberOfLinesPercentage / Number(height_step)) *
      Number(height_step);

    // added line
    if (descriptionLines > max_desc_line) {
      return max_desc_line;
    }

    if (descriptionLines > min_desc_line) {
      return descriptionLines;
    }

    return min_desc_line;
  };

  const isFileInChatroom = multipleFileId?.includes(_id);

  useEffect(() => {
    if (fetchChatRoomData && !isChatroomsLoading) {
      const data = chatRoomData?.pages?.[0]?.data?.length ?? 0;

      if (data > 1) {
        navigate(
          `${MAIN_ROUTES.DOCUMENT.VIEW}/${MAIN_ROUTES.DOCUMENT.CHAT}?fileId=${_id}`,
          {
            replace: true,
            state: { prevPath: pathname, prevPathName: pathname },
          },
        );
      } else {
        setShowDocumentChat(true);
        setShowPdfViewer(true);
        setShowActivitySidebar(false);
        createChatRoomFn({ file_id: _id! });
      }
    }
  }, [fetchChatRoomData, isChatroomsLoading, chatRoomData]);

  useEffect(() => {
    if (transcription_id) {
      if (file_type === 'video') {
        getVideoThumnailIDB(transcription_id)
          .then((data: string) => {
            if (data) {
              setThumbnail(data);
              setIsFromLocalFile(true);
            } else {
              setThumbnail('');
              setIsFromLocalFile(true);
            }
          })
          .catch((err) => {
            setThumbnail('');
            setIsFromLocalFile(true);
            throw new Error(err);
          });
      }
    }
  }, []);

  return (
    <>
      {isListLayout && (
        <div className="flex flex-wrap items-center gap-2 border-b border-t border-stroke-card px-4 py-2 min-[850px]:flex-nowrap">
          <div className="flex w-full items-center gap-4 bg-red-500/0 min-[850px]:w-[65%]">
            <div
              className={cn(
                'w-[1.5rem] flex-shrink-0',
                file_type === 'audio' && 'w-[1.1rem]',
                file_type === 'facebook' && 'w-[2rem]',
              )}
            >
              {getFileTypeIcon(file_type!)}
            </div>
            <div className="overflow-hidden bg-red-500/0">
              <p
                className={cn('cursor-pointer truncate bg-red-500/0')}
                title={file_name}
                onClick={clickFile}
              >
                {file_name}
              </p>
            </div>
          </div>

          <div className="ml-0 flex w-full items-center justify-between gap-4 min-[850px]:ml-auto min-[850px]:justify-end">
            <p className="flex-shrink-0 text-xs text-black/90">
              Last opened {getDateDistanceV1(date_updated!, { h: 8 }, true)}
            </p>
            <DropdownSort
              disabled={refetch}
              icon={
                <ThreeVerticalDots className={cn('w-[1rem] text-black/90')} />
              }
              sortChildren={<FileMenus {...props} />}
              buttonClassName="border-none shadow-none focus-visible:ring-slate-950/0 bg-transparent hover:bg-transparent p-0"
            />
          </div>
        </div>
      )}

      {!isListLayout && (
        <motion.div
          className={cn(
            'stom-shadow isolate cursor-pointer overflow-hidden rounded-md border border-stroke-card bg-card-main shadow-sm transition duration-500 hover:shadow-xl',
            isSelectedToAddFiles && addMyFilesModalOpen && 'border-primary-500',
            addMyFilesModalOpen &&
              isFileInChatroom &&
              'cursor-not-allowed opacity-30 hover:shadow-none',
          )}
          onClick={() => {
            if (!isSelectedToAddFiles && addMyFilesModalOpen) {
              setSelectedFiles([...selectedFiles, _id!]);
            } else if (isSelectedToAddFiles && addMyFilesModalOpen) {
              const filteredArray = selectedFiles.filter(
                (item) => item !== _id,
              );
              setSelectedFiles(filteredArray);
            } else {
              clickFile();
            }
          }}
        >
          <motion.div
            initial={{
              height: '10rem',
            }}
            animate={{
              height: 'auto',
            }}
            transition={{
              height: { delay: 0, duration: 0.4 },
            }}
            className={cn(
              'h-full w-full bg-slate-900/10 dark:bg-slate-50/10',
              !thumbnail && !extractThumbnail() && '-mt-4',
            )}
          >
            {file_type === 'audio' ? (
              <div className="flex h-[10rem] items-center justify-center bg-background-main">
                <Audio2 className="w-[10rem]" />
              </div>
            ) : (
              <Img
                src={thumbnail ?? extractThumbnail()}
                decode={false}
                loader={<SkeletonComponent height="100%" width="100%" />}
                container={(children) => {
                  return (
                    <motion.div
                      className="w-full"
                      initial={{
                        height: '10rem',
                        opacity: 0,
                      }}
                      animate={{
                        height: `${
                          videoFiles.includes(file_type!) ? 'auto' : '10rem'
                        }`,
                        opacity: 1,
                      }}
                      transition={{
                        height: { delay: 0, duration: 0.4 },
                        opacity: { delay: 0.5, duration: 0.4 },
                      }}
                    >
                      {children}
                    </motion.div>
                  );
                }}
                loading="lazy"
                unloader={<SkeletonComponent height={160} width="100%" />}
                className="h-auto max-h-[20rem] w-full object-cover"
              />
            )}
          </motion.div>

          <div
            className={cn(
              'relative z-10 border-t-2 border-stroke-card bg-background-main p-3 pt-1 text-text-paragraph hover:bg-hover-card',
              isSelectedToAddFiles &&
                addMyFilesModalOpen &&
                `${theme === 'light' ? 'bg-[#FFF6F5]' : 'bg-hover-main'}`,
            )}
          >
            <div className="my-1 flex w-full items-center gap-[.5rem] bg-red-500/0">
              <div
                className={cn(
                  'aspect-square w-[1.5rem] flex-shrink-0 bg-red-500/0',
                  file_type === 'audio' && 'w-[1.5rem]',
                  file_type === 'facebook' && 'w-[2rem]',
                  file_type === 'mixcloud' && 'w-[2.5rem]',
                  file_type === 'soundcloud' && 'w-[2.5rem]',
                  file_type === 'bbc' && 'w-[3rem]',
                  file_type === 'twitch' && 'w-[2rem]',
                )}
              >
                {getFileTypeIcon(file_type!)}
              </div>

              <div className="w-[80%] bg-red-500/0">
                <p
                  className={cn(
                    'flex-1 truncate bg-red-500/0 text-[.9rem] font-medium capitalize',
                  )}
                >
                  {!videoFiles.includes(file_type!) ? 'PDF' : file_type}
                </p>
              </div>

              <p
                className={cn(
                  'text-nowrap text-[.7rem] font-medium text-[#606060]',
                  addMyFilesModalOpen && 'hidden',
                )}
              >
                Last Opened {getDateDistanceV1(date_updated!, { h: 8 }, true)}
              </p>
            </div>
            <div className="mx-auto w-[100%] bg-blue-500/0">
              <div className="">
                <p title={file_name} className="truncate font-semibold">
                  {file_name}
                </p>
                {description?.length !== 0 && (
                  <div
                    style={{
                      overflow: 'hidden',
                      display: '-webkit-box',
                      WebkitBoxOrient: 'vertical',
                      WebkitLineClamp: getCardScore({
                        chats: user_total_chat_count,
                        height_step: 1,
                        max_chats: filesLenght || 0,
                        max_desc_line: 4,
                        min_desc_line: 1,
                      }),
                    }}
                    title={extractDescription()}
                  >
                    <ReactMarkdown
                      className="mt-1 text-[.7rem]"
                      children={extractDescription()}
                      remarkPlugins={[remarkGfm]}
                      components={markDownElements({
                        customP:
                          'line whitespace-wrap mb-0 break-words text-[12px] leading-[18px]',
                        customA: 'mb-6 text-[.5rem] leading-[1.5rem] underline',
                        customH1:
                          'mb-7 mt-10 leading-[1.5rem] text-[1.5rem] font-bold',
                        customH2:
                          'mb-5 mt-10 leading-[1.5rem] text-[1.3rem] font-semibold',
                        customH3:
                          'mb-2 mt- leading-[1.5rem] text-[1em] font-semibold',
                        customH4:
                          'mb-2 mt- leading-[1.5rem] text-[1em] font-semibold',
                        // customPre: 'auto w-max-[5rem]',
                      })}
                    />
                  </div>
                )}
              </div>
              <div className="mt-1 flex items-center justify-between gap-2 bg-red-500/0 text-[.7rem] text-placeholder-main">
                <p className="flex items-center gap-1 bg-red-500/0">
                  <Clock className="aspect-square w-[.7rem] translate-y-[.05rem]" />
                  {getDateDistanceV1(date_created!, { h: 8 }, true, true)}
                </p>
                {addMyFilesModalOpen ? (
                  <p className="text-nowrap text-[.7rem] font-medium text-[#606060]">
                    Last Opened{' '}
                    {getDateDistanceV1(date_updated!, { h: 8 }, true)}
                  </p>
                ) : (
                  <div className={cn('flex items-center')}>
                    <Button
                      id="view-chats-button-single-file"
                      variant="ghost"
                      className="h-fit w-fit rounded-full p-1 hover:bg-hover-main hover:text-text-paragraph"
                      icon={
                        <ChatBubbleIcon className="size-4 stroke-icon-main" />
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        setVideoLink('');
                        setSingleFile({ fileId: _id });
                        setModalConfig({
                          modalOpen: true,
                          modalChildren: (
                            <ViewChatsModal
                              processId={transcription_id!}
                              fileId={_id!}
                              fileType={file_type!}
                            />
                          ),
                          modalClass: 'w-[40rem] pt-4 px-6 pb-8',
                        });
                      }}
                    />
                    <Button
                      id="move-button-single-file"
                      variant="ghost"
                      className="h-fit w-fit rounded-full p-1 hover:bg-hover-main hover:text-text-paragraph"
                      icon={<Move className="h-4 w-4 text-icon-main" />}
                      onClick={(e) => {
                        e.stopPropagation();
                        setVideoLink('');
                        setSingleFile({ fileId: _id });
                        setModalConfig({
                          modalOpen: true,
                          modalChildren: (
                            <MoveToFolderModal
                              fromFolder={foldered_by_user?.[0]?.folder_id!}
                              folderIdPath={folderIdPath}
                            />
                          ),
                          modalClass: 'w-[min(90%,40rem)] pt-4 px-6 pb-8',
                        });
                      }}
                    />

                    {!is_default && (
                      <DropdownSort
                        disabled={refetch}
                        icon={
                          <ThreeVerticalDots
                            className={cn(
                              'w-[1rem] rotate-90 text-icon-main text-inherit',
                            )}
                          />
                        }
                        sortChildren={<FileMenus {...props} />}
                        variant="ghost"
                        buttonClassName="border-none shadow-none focus-visible:ring-slate-950/0 bg-transparent p-1 rounded-full h-fit hover:bg-hover-main hover:text-text-paragraph"
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </>
  );
};

export default SingleFile;
