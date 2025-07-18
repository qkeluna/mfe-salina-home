// import FolderLibrary from '@/assets/icons/FolderLibrary';
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from '@/components/ui/select';
// import { useProjectService } from '@/dataServices/bebot/project';
// import '@/styles/scrollbar.css';
// import { useRef, useState } from 'react';
// import { useQueryClient } from 'react-query';
// import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
// import CreateProjectModal from './CreateProjectModal';

// interface ProjectSelectorProps {
//   selectedProject: string;
//   onProjectSelect: (projectId: string) => void;
//   placeholder?: string;
//   className?: string;
//   triggerClassName?: string;
//   label?: string;
//   showLabel?: boolean;
// }

// const ProjectSelector = ({
//   selectedProject,
//   onProjectSelect,
//   placeholder = 'Select a project',
//   className,
//   triggerClassName = 'w-[240px]',
//   // label = 'Use a Project',
//   // showLabel = true,
// }: ProjectSelectorProps) => {
//   const queryClient = useQueryClient();
//   const scrollRef = useRef<HTMLDivElement>(null);
//   const { useGetInfiniteProjects } = useProjectService();

//   const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
//   const [lastSelectedProject, setLastSelectedProject] = useState<string>('');

//   // Use infinite projects for better performance
//   const {
//     data: infiniteProjectsData,
//     isLoading: isLoadingInfiniteProjects,
//     fetchNextPage,
//     hasNextPage,
//     isFetchingNextPage,
//   } = useGetInfiniteProjects(5);

//   const handleScroll = () => {
//     if (!scrollRef.current) return;

//     const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
//     const isNearBottom = scrollTop + clientHeight >= scrollHeight - 5;

//     if (isNearBottom && hasNextPage && !isFetchingNextPage) {
//       fetchNextPage();
//     }
//   };

//   const handleProjectSelect = (projectId: string) => {
//     if (projectId === 'new-project') {
//       setLastSelectedProject(selectedProject); // Store the last selection
//       setIsCreateModalOpen(true);
//       return;
//     }
//     onProjectSelect(projectId);
//   };

//   const handleModalClose = () => {
//     setIsCreateModalOpen(false);
//     onProjectSelect(lastSelectedProject); // Restore the last selection
//   };

//   const handleProjectCreated = (projectId: string) => {
//     queryClient.invalidateQueries(['projects']);
//     queryClient.invalidateQueries(['infiniteProjects']);
//     onProjectSelect(projectId); // Select the newly created project
//     handleModalClose();
//   };

//   return (
//     <div className={`flex flex-col gap-2 ${className}`}>
//       {/* {showLabel && <p className="text-sm text-text-paragraph">{label}</p>} */}
//       <FolderLibrary className="size-5 text-icon-main stroke-icon-main" />

//       <Select value={selectedProject} onValueChange={handleProjectSelect}>
//         <SelectTrigger className={triggerClassName}>
//           <SelectValue placeholder={placeholder} />
//         </SelectTrigger>
//         <SelectContent>
//           <div
//             ref={scrollRef}
//             className="max-h-[140px] overflow-y-auto scrollbar"
//             onScroll={handleScroll}
//           >
//             {isLoadingInfiniteProjects ? (
//               <div className="p-4 flex justify-center items-center">
//                 <AnimatedLoader height={20} width={20} />
//               </div>
//             ) : (
//               <>
//                 {infiniteProjectsData?.pages
//                   .flatMap((page) => page.data)
//                   .map((project) => (
//                     <SelectItem key={project.id} value={project.id}>
//                       {project.name}
//                     </SelectItem>
//                   ))}
//                 {isFetchingNextPage && (
//                   <div className="p-4 flex justify-center items-center">
//                     <AnimatedLoader height={20} width={20} />
//                   </div>
//                 )}
//               </>
//             )}
//           </div>
//           {/* Divider */}
//           <div className="h-[1px] bg-button-tertiary-hover my-2" />
//           <SelectItem
//             value="new-project"
//             className="focus:border-[#EBEAE9] focus-visible:ring-0 focus-visible:border-2 mt-1 pt-1"
//           >
//             Start a new project
//           </SelectItem>
//         </SelectContent>
//       </Select>

//       {isCreateModalOpen && (
//         <CreateProjectModal
//           isOpen={isCreateModalOpen}
//           onClose={handleModalClose}
//           onSuccess={handleProjectCreated}
//         />
//       )}
//     </div>
//   );
// };

// export default ProjectSelector;
