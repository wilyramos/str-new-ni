// ─── Components — Uploaders ───────────────────────────────────────────────────
export { MediaUploader } from '@/features/media/media/uploaders/MediaUploader';

// ─── Components — Display ────────────────────────────────────────────────────
export { MediaImage } from '@/features/media/media/display/MediaImage';
export { MediaVideo } from '@/features/media/media/display/MediaVideo';
export { MediaGallery } from '@/features/media/media/display/MediaGallery';

// ─── Components — Management ─────────────────────────────────────────────────
export { MediaCard } from '@/features/media/media/management/MediaCard';
export { MediaGrid } from '@/features/media/media/management/MediaGrid';
export { MediaPicker } from '@/features/media/media/management/MediaPicker';
export { MediaDeleteButton } from '@/features/media/media/management/MediaDeleteButton';

// ─── Components — Feedback ───────────────────────────────────────────────────
export { UploadDropzone } from '@/features/media/media/feedback/UploadDropzone';
export { UploadProgress } from '@/features/media/media/feedback/UploadProgress';
export { UploadError } from '@/features/media/media/feedback/UploadError';

// ─── Hooks ───────────────────────────────────────────────────────────────────
export { useUploadMedia } from '@/features/media/media/hooks/useUploadMedia';
export { useDeleteMedia } from '@/features/media/media/hooks/useDeleteMedia';
export { useMediaList } from '@/features/media/media/hooks/useMediaList';
export { useMediaPicker } from '@/features/media/media/hooks/useMediaPicker';

// ─── Service ─────────────────────────────────────────────────────────────────
export { MediaService } from '@/features/media/media/services/media.service';

// ─── Types ───────────────────────────────────────────────────────────────────
export type {
  Media,
  MediaFolder,
  ResourceType,
  UploadResponse,
  UploadErrorItem,
  MediaListParams,
  MediaListResponse,
  UploadMediaParams,
  DeleteMediaResponse,
  UploadStatus,
  FileUploadState,
  MediaUploaderBaseProps,
  MediaPickerProps,
  MediaCardProps,
  CloudinaryTransformOptions,
} from '@/features/media/media/types/media.types';

// ─── Schemas (Validación Zod para formularios o integraciones externas) ──────
export {
  MediaSchema,
  MediaFolderSchema,
  ResourceTypeSchema,
  UploadResponseSchema,
  MediaListResponseSchema,
  SingleFileSchema,
  UploadMediaParamsSchema,
} from '@/features/media/media/types/media.schemas';

// ─── Utils — Media Helpers ───────────────────────────────────────────────────
export {
  formatBytes,
  formatDuration,
  formatResolution,
  formatAspectRatio,
  isImageMimetype,
  isVideoMimetype,
  isSupportedMimetype,
  getResourceTypeFromMime,
  getResourceTypeFromUrl,
  validateFile,
  validateFileBatch,
  createPreviewUrl,
  revokePreviewUrl,
  revokeAllPreviewUrls,
  getUploadSummary,
  isTerminalStatus,
  isActiveStatus,
  isMediaImage,
  isMediaVideo,
  sortMedia,
  partitionMedia,
  getTotalSize,
  getPrimaryImage,
  deduplicateMedia,
} from '@/features/media/media/utils/media.utils';

// ─── Utils — Cloudinary Engine ───────────────────────────────────────────────
export {
  buildCloudinaryUrl,
  buildSrcSet,
  buildBlurUrl,
  buildVideoThumbnailUrl,
  extractPublicIdFromUrl,
} from '@/features/media/media/utils/cloudinary.utils';

// ─── Constants (Fuente de Verdad Única) ──────────────────────────────────────
export {
  ALLOWED_FOLDERS_LIST,
  ALLOWED_RESOURCE_TYPES_LIST,
  ALLOWED_IMAGE_MIMETYPES,
  ALLOWED_VIDEO_MIMETYPES,
  MAX_IMAGE_SIZE_BYTES,
  MAX_VIDEO_SIZE_BYTES,
  MAX_FILES_PER_REQUEST,
  ACCEPT_MAP,
  FOLDER_LABELS,
  SIZE_LABELS,
} from '@/features/media/media/types/media.constants';