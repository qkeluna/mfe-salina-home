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
        <div className="border-t border-b border-stroke-card px-4 gap-2 py-2 flex flex-wrap items-center min-[850px]:flex-nowrap">
          <div className="flex gap-4 items-center w-full min-[850px]:w-[65%] bg-red-500/0">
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
                className={cn('bg-red-500/0 truncate cursor-pointer')}
                title={file_name}
                onClick={clickFile}
              >
                {file_name}
              </p>
            </div>
          </div>

          <div className="flex items-center w-full ml-0 min-[850px]:ml-auto justify-between min-[850px]:justify-end gap-4">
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
            'stom-shadow bg-card-main border hover:shadow-xl cursor-pointer border-stroke-card shadow-sm rounded-md isolate overflow-hidden duration-500 transition ',
            isSelectedToAddFiles && addMyFilesModalOpen && 'border-primary-500',
            addMyFilesModalOpen &&
              isFileInChatroom &&
              'cursor-not-allowed opacity-30  hover:shadow-none',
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
              'bg-slate-900/10 dark:bg-slate-50/10 w-full h-full',
              !thumbnail && !extractThumbnail() && '-mt-4',
            )}
          >
            {file_type === 'audio' ? (
              <div className="bg-background-main h-[10rem] flex justify-center items-center">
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
                className="w-full max-h-[20rem] h-auto object-cover"
              />
            )}
          </motion.div>

          <div
            className={cn(
              'relative z-10 p-3 pt-1 bg-background-main hover:bg-hover-card border-t-2 border-stroke-card text-text-paragraph',
              isSelectedToAddFiles &&
                addMyFilesModalOpen &&
                `${theme === 'light' ? 'bg-[#FFF6F5]' : 'bg-hover-main'}`,
            )}
          >
            <div className="flex gap-[.5rem] bg-red-500/0 w-full items-center my-1">
              <div
                className={cn(
                  'w-[1.5rem] flex-shrink-0 aspect-square bg-red-500/0 ',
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
                    'truncate bg-red-500/0 flex-1 font-medium capitalize text-[.9rem]',
                  )}
                >
                  {!videoFiles.includes(file_type!) ? 'PDF' : file_type}
                </p>
              </div>

              <p
                className={cn(
                  'font-medium text-[#606060] text-[.7rem] text-nowrap ',
                  addMyFilesModalOpen && 'hidden',
                )}
              >
                Last Opened {getDateDistanceV1(date_updated!, { h: 8 }, true)}
              </p>
            </div>
            <div className="bg-blue-500/0 w-[100%] mx-auto">
              <div className="">
                <p title={file_name} className="font-semibold truncate">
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
                      className="text-[.7rem] mt-1"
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
              <div className="text-placeholder-main text-[.7rem] flex items-center justify-between gap-2 bg-red-500/0 mt-1">
                <p className="flex items-center gap-1 bg-red-500/0">
                  <Clock className="aspect-square w-[.7rem] translate-y-[.05rem]" />
                  {getDateDistanceV1(date_created!, { h: 8 }, true, true)}
                </p>
                {addMyFilesModalOpen ? (
                  <p className="font-medium text-[#606060] text-[.7rem] text-nowrap ">
                    Last Opened{' '}
                    {getDateDistanceV1(date_updated!, { h: 8 }, true)}
                  </p>
                ) : (
                  <div className={cn('flex items-center')}>
                    <Button
                      id="view-chats-button-single-file"
                      variant="ghost"
                      className="h-fit w-fit p-1 rounded-full hover:bg-hover-main hover:text-text-paragraph"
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
                      className="p-1 rounded-full h-fit w-fit hover:bg-hover-main hover:text-text-paragraph"
                      icon={<Move className="w-4 h-4 text-icon-main" />}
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
                              'w-[1rem] rotate-90 text-inherit text-icon-main',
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
