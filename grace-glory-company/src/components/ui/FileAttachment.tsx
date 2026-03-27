import React from 'react';
import { FileText, Image as ImageIcon, File, Download, ExternalLink } from 'lucide-react';

interface FileAttachmentProps {
  url: string;
  name: string;
  type?: string;
  size?: number;
  showPreview?: boolean;
}

export const FileAttachment: React.FC<FileAttachmentProps> = ({ 
  url, 
  name, 
  type, 
  size,
  showPreview = true 
}) => {
  const isImage = type?.startsWith('image/') || /\.(jpg|jpeg|png|webp)$/i.test(name);
  const isPdf = type === 'application/pdf' || /\.pdf$/i.test(name);
  const isDoc = /\.(doc|docx)$/i.test(name);
  const isExcel = /\.(xls|xlsx)$/i.test(name);

  const formatSize = (bytes?: number) => {
    if (!bytes) return '';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getIcon = () => {
    if (isImage) return <ImageIcon size={20} className="text-brand" />;
    if (isPdf || isDoc || isExcel) return <FileText size={20} className="text-brand" />;
    return <File size={20} className="text-brand" />;
  };

  return (
    <div className="space-y-3">
      {isImage && showPreview && (
        <div className="relative group max-w-[300px]">
          <img 
            src={url} 
            alt={name} 
            className="rounded-xl max-h-[200px] w-auto object-cover border border-border"
            referrerPolicy="no-referrer"
          />
          <a 
            href={url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-xl"
          >
            <ExternalLink size={24} className="text-white" />
          </a>
        </div>
      )}
      
      <div className="flex items-center gap-4 p-4 bg-surface-3 border border-border rounded-xl group hover:border-brand/30 transition-colors max-w-md">
        <div className="w-10 h-10 rounded-lg bg-brand/10 flex items-center justify-center flex-shrink-0">
          {getIcon()}
        </div>
        
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-text-primary truncate font-display" title={name}>
            {name}
          </p>
          {size && (
            <p className="text-[10px] text-text-muted uppercase tracking-wider font-bold">
              {formatSize(size)}
            </p>
          )}
        </div>

        <a 
          href={url} 
          download={name}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 text-text-muted hover:text-brand transition-colors"
        >
          <Download size={20} />
        </a>
      </div>
    </div>
  );
};
