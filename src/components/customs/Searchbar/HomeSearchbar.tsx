/* eslint-disable @typescript-eslint/no-unused-vars */
import { File, Playlist, SalinaBot, ThreeVerticalDots } from '@/assets/icons';
import ProjectLibrary from '@/assets/icons/ProjectLibrary';
import { Button, Input } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { terminateAllActiveTranscoder } from '@/core/services/TranscoderRegistry';
import { useProjectService } from '@/dataServices/bebot/project';
import useUpload from '@/hooks/useUpload';
import { homeLang } from '@/lib/lang/homeLang';
import { cn } from '@/lib/utils';
import { useAppEvents } from '@/zustand/stores/AppEvents';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useProjectStore } from '@/zustand/stores/projectStore';
import { useEffect, useRef, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { useInView } from 'react-intersection-observer';
import { useLocation, useSearchParams } from 'react-router-dom';
import HorizontalScrollContainer from '../HorizontalScroll/HorizontalScrollContainer';
import ResumableUploadCardModal from '../Transcoder/ResumableUploadCardModal';
import UploadTranscoderCard from '../Transcoder/UploadTranscoderCard';
import TooltipWrapper from '../Wrappers/TooltipWrapper';
import CustomTextArea from './CustomTextarea';
import ModelSelection from './ModelSelection';
import ProjectContent from './ProjectContent';
import SearchContent from './SearchContent';
import UploadFileCards from './UploadFileCards';

const HomeSearchBar = () => {
  // const { setResetPlayerState } = videoPlayerStore();
  const { hash } = useLocation();
  const { reset } = useAppEvents(['reset']);
  const hiddenFileInput = useRef<HTMLInputElement>(null);
  const {
    selectedSearchSource,
    generateImage,
    setGenerateImage,
    setModalConfig,
  } = useMainStore([
    'selectedSearchSource',
    'generateImage',
    'setGenerateImage',
    'setModalConfig',
  ]);

  const { fileList, setFileList } = useFileStore();
  const [selectedProject, setSelectedProject] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [isProjectPopoverOpen, setIsProjectPopoverOpen] = useState(false);

  const { handleSelectFile } = useUpload();

  const [searchParams, setSearchParams] = useSearchParams();

  const isFileSelected = fileList.length > 0;

  // project selection
  const [localSelectedProject, setLocalSelectedProject] = useState<string>('');
  const { useGetInfiniteProjects } = useProjectService();
  const {
    data: projectsData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetInfiniteProjects(5);
  const { setProjectsData } = useProjectStore();

  // Store projects data in zustand when it changes
  useEffect(() => {
    if (projectsData) {
      setProjectsData(projectsData);
    }
  }, [projectsData, setProjectsData]);

  const handleProjectSelect = (projectId: string) => {
    // console.log('Project ID received in UploadTranscoderCard:', projectId);
    setLocalSelectedProject(projectId);
    // Find the project title from the data
    const allProjects =
      projectsData?.pages.flatMap((page) => page.data || []) || [];
    const project = allProjects.find((p) => p.id === projectId);
    if (project) {
      setSelectedProject({ id: projectId, title: project.name });
    }
  };

  const handleClick = () => {
    if (hiddenFileInput && hiddenFileInput.current) {
      hiddenFileInput.current.click();
    }
  };

  const { ref: leftRef } = useInView({
    threshold: 0,
  });

  const { ref: rightRef } = useInView({
    threshold: 0,
  });

  const uploadVideo = () => {
    setModalConfig({
      modalChildren: hash.includes('resumable') ? (
        <ResumableUploadCardModal />
      ) : (
        <UploadTranscoderCard projectsData={projectsData} />
      ),

      modalOpen: true,
      onClose: () => {
        reset();
        terminateAllActiveTranscoder();
      },
      modalClass: 'w-full max-w-[570px]',
    });
  };

  const handleRemoveFile = (name: string) => {
    const filteredFiles = fileList.filter((f) => f.name !== name);
    setFileList([...filteredFiles]);
    if (hiddenFileInput && hiddenFileInput.current) {
      hiddenFileInput.current.value = '';
    }
  };

  return (
    <div className="w-full bg-card-main rounded-lg my-10 p-4">
      <CustomTextArea selectedProject={selectedProject} />

      <div className="flex flex-col relative">
        <HorizontalScrollContainer>
          <div ref={leftRef} />

          {fileList.length ? (
            <div className="flex items-center gap-2 mb-2 ">
              {fileList?.map((item: any) => {
                return (
                  <UploadFileCards
                    data={item}
                    handleResetInput={() => handleRemoveFile(item.name)}
                  />
                );
              })}
            </div>
          ) : null}

          <div ref={rightRef} />
        </HorizontalScrollContainer>
        <div className="flex items-center justify-start gap-2 mt-2 bg-red-500/0 h-[2rem]">
          <ModelSelection />

          <Popover>
            <TooltipWrapper side="bottom" content="Select Focus">
              <PopoverTrigger asChild>
                <Button
                  id="source-button-home"
                  icon={
                    selectedSearchSource ? (
                      <span>{selectedSearchSource.icon}</span>
                    ) : (
                      <SalinaBot className="h-4 w-4" />
                    )
                  }
                  size="sm"
                  variant="outline"
                  className="bg-input-and-foreground-main border-stroke-main focus:stroke-main text-text-paragraph rounded-md hover:bg-hover-main"
                  disabled={!!generateImage || fileList.length >= 3}
                >
                  {/* {selectedSearchSource
                    ? selectedSearchSource.title
                    : homeLang.searchBar.searchLabel} */}
                </Button>
              </PopoverTrigger>
            </TooltipWrapper>
            <PopoverContent className="p-4 w-auto" align="start">
              <SearchContent />
            </PopoverContent>
          </Popover>

          <Popover
            open={isProjectPopoverOpen}
            onOpenChange={setIsProjectPopoverOpen}
          >
            <TooltipWrapper side="bottom" content="Use a project">
              <PopoverTrigger asChild>
                <Button
                  id="project-button-home"
                  icon={
                    <ProjectLibrary className="h-4 w-4 text-text-paragraph" />
                  }
                  size="sm"
                  variant="outline"
                  className="bg-input-and-foreground-main border-stroke-main focus:stroke-main text-text-paragraph rounded-md hover:bg-hover-main"
                  disabled={!!generateImage || fileList.length >= 3}
                >
                  {/* {selectedSearchSource
                    ? selectedSearchSource.title
                    : homeLang.searchBar.searchLabel} */}
                </Button>
              </PopoverTrigger>
            </TooltipWrapper>
            <PopoverContent
              className="p-2 w-[240px] border border-stroke-main rounded-lg"
              side="top"
            >
              <ProjectContent
                selectedProject={localSelectedProject}
                onProjectSelect={handleProjectSelect}
                onClose={() => setIsProjectPopoverOpen(false)}
                projectsData={projectsData}
                isLoading={projectsData === undefined}
                fetchNextPage={fetchNextPage}
                hasNextPage={hasNextPage}
                isFetchingNextPage={isFetchingNextPage}
              />
            </PopoverContent>
          </Popover>

          {/* selected project */}
          {selectedProject && (
            <div className="flex items-center gap-2 px-3 py-1 bg-icon-project border-2 border-icon-library rounded-lg">
              <ProjectLibrary className="h-4 w-4 text-icon-library" />
              <span className="text-sm text-icon-library">
                {selectedProject.title}
              </span>
              <button
                type="button"
                aria-label="Remove selected project"
                onClick={() => setSelectedProject(null)}
                className="text-icon-library hover:text-icon-library/80"
              >
                <FiX size={14} />
              </button>
            </div>
          )}

          <DropdownMenu>
            <TooltipWrapper side="bottom" content="Select Attachments">
              <DropdownMenuTrigger className="ml-auto" asChild>
                <Button
                  id="attachments-button-home"
                  variant="outline"
                  icon={<FiX className="rotate-45" size={16} />}
                  size="sm"
                  className="bg-input-and-foreground-main border-stroke-main focus:stroke-main text-text-paragraph hover:bg-hover-main hover:text-text-paragraph"
                  disabled={fileList.length >= 3 || !!generateImage}
                >
                  {/* Media */}
                </Button>
              </DropdownMenuTrigger>
            </TooltipWrapper>
            <DropdownMenuContent align="start">
              <DropdownMenuGroup>
                <DropdownMenuItem
                  id="add-file-button-home"
                  onClick={handleClick}
                  disabled={fileList.length >= 3 || !!generateImage}
                  className="gap-2"
                >
                  <File width={20} height={20} color="#050505" />
                  {homeLang.searchBar.fileLabel}
                </DropdownMenuItem>
                <DropdownMenuItem
                  id="upload-video-button-home"
                  onClick={uploadVideo}
                  disabled={!!generateImage}
                  className="gap-2"
                >
                  {/* <Button
                    icon={}
                    variant="outline"
                    size="sm"
                    className="bg-white rounded-md"
                  > */}
                  <Playlist width={20} height={20} color="#050505" />
                  {homeLang.searchBar.videoLabel}
                  {/* </Button> */}
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <TooltipWrapper side="bottom" content="More Options">
              <DropdownMenuTrigger className="" asChild>
                <Button
                  id="open-menu-button-home"
                  variant="outline"
                  icon={
                    <ThreeVerticalDots className={cn('w-[1rem] rotate-90')} />
                  }
                  size="sm"
                  className="bg-input-and-foreground-main border-stroke-main focus:stroke-main text-text-paragraph hover:bg-hover-main hover:text-text-paragraph"
                >
                  {/* Media */}
                </Button>
              </DropdownMenuTrigger>
            </TooltipWrapper>

            <DropdownMenuContent align="start">
              <DropdownMenuGroup>
                <DropdownMenuItem
                  id="generate-image-div-home"
                  onClick={(e) => e.preventDefault()}
                  className="gap-2"
                >
                  <div className="gap-2 flex items-center">
                    <Switch
                      id="generate-image-toggle-button-home"
                      checked={generateImage}
                      onCheckedChange={(checked) => {
                        setGenerateImage(checked);

                        if (searchParams.has('mode') && !checked) {
                          searchParams.delete('mode');
                          setSearchParams(searchParams);
                        } else {
                          setSearchParams(
                            (prev) => {
                              prev.set('mode', 'image');
                              return prev;
                            },
                            { replace: true },
                          );
                        }
                      }}
                      disabled={isFileSelected}
                    />
                    <span className="text-sm font-medium">
                      {homeLang.searchBar.generateToggle}
                    </span>
                  </div>
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <Input
            id="search-input-custom"
            type="file"
            multiple
            onChange={handleSelectFile}
            ref={hiddenFileInput}
            className="hidden"
            disabled={!!generateImage}
            max={3}
            accept="application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.openxmlformats-officedocument.presentationml.presentation, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, text/plain"
          />
        </div>
      </div>
    </div>
  );
};

export default HomeSearchBar;
