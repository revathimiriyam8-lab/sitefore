export type Breakpoint = 'desktop' | 'laptop' | 'tablet' | 'mobile';

export type ResponsiveBreakpoint = Exclude<Breakpoint, 'desktop'>;

export type ElementType =
  | 'section'
  | 'container'
  | 'columns'
  | 'heading'
  | 'paragraph'
  | 'image'
  | 'button'
  | 'link'
  | 'card'
  | 'navbar'
  | 'footer'
  | 'hero'
  | 'testimonials'
  | 'pricing'
  | 'contact'
  | 'form'
  | 'form-field'
  | 'divider';

export type ComponentCategory =
  | 'Layout'
  | 'Typography'
  | 'Navigation'
  | 'Buttons'
  | 'Media'
  | 'Forms'
  | 'Marketing'
  | 'Content'
  | 'Footer';

export interface ElementStyle {
  display?: string;
  flexDirection?: string;
  justifyContent?: string;
  alignItems?: string;
  flexWrap?: string;
  gap?: string;
  gridTemplateColumns?: string;
  width?: string;
  maxWidth?: string;
  minHeight?: string;
  height?: string;
  padding?: string;
  margin?: string;
  fontFamily?: string;
  fontSize?: string;
  fontWeight?: string;
  lineHeight?: string;
  letterSpacing?: string;
  textAlign?: string;
  color?: string;
  textDecoration?: string;
  backgroundColor?: string;
  backgroundImage?: string;
  borderRadius?: string;
  borderWidth?: string;
  borderColor?: string;
  borderStyle?: string;
  boxShadow?: string;
  opacity?: string;
  transition?: string;
  overflow?: string;
  objectFit?: string;
  cursor?: string;
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
  children?: { id: string; label: string; href: string }[];
}

export interface FormValidationRule {
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  errorMessage?: string;
}

export interface FormFieldConfig {
  fieldType: 'text' | 'email' | 'number' | 'select' | 'checkbox' | 'radio' | 'textarea' | 'submit';
  label: string;
  name: string;
  placeholder?: string;
  required?: boolean;
  options?: string[];
  validation?: FormValidationRule;
}

export interface ElementInteraction {
  hoverEffect?: 'none' | 'lift' | 'scale' | 'glow' | 'tint';
  scrollEffect?: 'none' | 'fade-up' | 'fade-in' | 'slide-left';
  transitionMs?: number;
  clickAction?: 'none' | 'scroll-top' | 'toggle-message' | 'navigate';
  clickTarget?: string;
}

export interface SiteElement {
  id: string;
  symbolId?: string;
  name: string;
  type: ElementType;
  tag: string;
  content?: string;
  children: SiteElement[];
  attributes: Record<string, string>;
  styles: ElementStyle;
  responsiveStyles: Partial<Record<ResponsiveBreakpoint, ElementStyle>>;
  interaction?: ElementInteraction;
  navItems?: NavItem[];
  formField?: FormFieldConfig;
  settings?: Record<string, string | number | boolean>;
  hidden?: boolean;
  locked?: boolean;
}

export interface PageSeoMetadata {
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  noIndex?: boolean;
}

export interface SitePage {
  id: string;
  name: string;
  slug: string;
  title: string;
  description: string;
  seo?: PageSeoMetadata;
  elements: SiteElement[];
  customHtmlOverride?: string | null;
  customCss?: string;
  customJs?: string;
}

export interface ThemeTokens {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  mutedText: string;
  border: string;
  headingFont: string;
  bodyFont: string;
  borderRadius: string;
}

export interface ProjectAsset {
  id: string;
  name: string;
  filename: string;
  url: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
}

export interface CustomComponent {
  id: string;
  name: string;
  category: ComponentCategory;
  createdAt: string;
  element: SiteElement;
}

export interface ProjectBreakpoints {
  desktop: number;
  laptop: number;
  tablet: number;
  mobile: number;
}

export interface SiteProject {
  schemaVersion?: number;
  slug: string;
  name: string;
  description: string;
  templateId?: string;
  createdAt: string;
  updatedAt: string;
  theme: ThemeTokens;
  breakpoints: ProjectBreakpoints;
  pages: SitePage[];
  assets: ProjectAsset[];
  customComponents: CustomComponent[];
}

export interface ProjectSummary {
  slug: string;
  name: string;
  description: string;
  templateId?: string;
  pageCount: number;
  elementCount: number;
  assetCount: number;
  backupCount: number;
  createdAt: string;
  updatedAt: string;
  previewImage?: string;
}

export interface ProjectBackup {
  filename: string;
  createdAt: string;
  size: number;
}

export interface EditorSettings {
  autoSave: boolean;
  showOutlines: boolean;
  snapToGrid: boolean;
  defaultBreakpoints: ProjectBreakpoints;
  exportIncludeComments: boolean;
  localProjectsDirLabel: string;
}

export interface ComponentDefinition {
  id: string;
  label: string;
  category: ComponentCategory;
  description: string;
  icon: string;
  create: () => SiteElement;
}

export interface ComponentPropSchema {
  key: string;
  label: string;
  kind: 'text' | 'url' | 'color' | 'select' | 'boolean';
  options?: string[];
  required?: boolean;
}

export interface ComponentRegistryEntry {
  id: string;
  type: ElementType;
  category: ComponentCategory;
  label: string;
  description: string;
  acceptsChildren: boolean;
  allowedTags: string[];
  propSchema: ComponentPropSchema[];
  create: () => SiteElement;
}

export type InspectorPanelId =
  | 'layout'
  | 'typography'
  | 'spacing'
  | 'appearance'
  | 'background'
  | 'states';

export interface InspectorPanelDescriptor {
  id: InspectorPanelId;
  title: string;
  supportsResponsive: boolean;
}

export interface WebsiteTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  previewImage: string;
  accentColor: string;
  createProject: (name: string, slug: string) => SiteProject;
}

export interface EditorDocumentState {
  project: SiteProject;
  activePageId: string;
  selectedIds: string[];
  breakpoint: Breakpoint;
}

export interface HistoryStack<T> {
  past: T[];
  present: T;
  future: T[];
  limit: number;
}

export interface AutosaveState {
  dirty: boolean;
  saving: boolean;
  revision: number;
  lastSavedAt: string | null;
  lastError: string | null;
}

export interface ClipboardElementPayload {
  format: 'siteforge/elements-v1';
  copiedAt: string;
  elements: SiteElement[];
}

export type ShortcutActionId =
  | 'save'
  | 'undo'
  | 'redo'
  | 'duplicate'
  | 'delete';

export interface ShortcutBinding {
  action: ShortcutActionId;
  key: string;
  mod?: boolean;
  shift?: boolean;
  allowInInput?: boolean;
  label: string;
}

export type InteractionStyleState = 'default' | 'hover' | 'focus' | 'active';

export interface ElementStateStyles {
  hover?: Partial<ElementStyle>;
  focus?: Partial<ElementStyle>;
  active?: Partial<ElementStyle>;
}
