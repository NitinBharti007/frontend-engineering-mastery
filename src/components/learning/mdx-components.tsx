import type { ReactNode } from "react";
import {
  Accordion,
  Accordions,
  Callout,
  Card,
  Cards,
  File,
  FileTree,
  Folder,
  Step,
  Steps,
} from "./documentation-components";
import { Tabs } from "./documentation-tabs";
import type { MDXComponents } from "mdx/types";
import { KnowledgeCheck, PredictOutput, StepVisualizer } from "./mdx-interactions";
import { CodePlayground } from "./code-playground";
import { CopyablePre } from "./copyable-pre";
import { PracticeChallenge } from "./coding-challenge";
import { YouTubeVideo } from "./youtube-video";
import { ConceptFlow } from "./concept-flow";
import { CatalogStrategyLab, SystemDesignFlowLab } from "./system-design-labs";
import { CapacityEstimateLab, LatencyPercentileLab } from "./capacity-labs";
import { ArchitectureMap, SearchStateLab } from "./system-design-visuals";
import { RequirementsStory } from "./requirements-story";
import { CartOwnershipLab, CheckoutMachineLab, StateHomeLab } from "./state-labs";
import { NormalizationLab, ContractValidationLab } from "./data-model-labs";
import {
  ApiContractLab,
  ApiExchangeLab,
  ApiIntegrationLab,
  ApiPayloadLab,
  ApiWorkspaceLab,
} from "./api-design-labs";
import {
  InputRateLab,
  PartialBoardLab,
  RequestScheduleLab,
  RetryPolicyLab,
  SearchRaceLab,
} from "./fetching-labs";
import {
  CacheEvictionLab,
  CacheInvalidationLab,
  CacheKeyLab,
  HttpCacheLab,
  StaleRefreshLab,
} from "./caching-labs";
import {
  AcknowledgementOrderLab,
  ConflictResolutionLab,
  IdempotencyLab,
  MutationFeedbackLab,
  ReadYourWritesLab,
  RollbackMutationLab,
  TemporaryTaskLab,
} from "./mutation-labs";
import {
  ComponentBoundaryLab,
  HydrationLab,
  NavigationHistoryLab,
  RegenerationLab,
  RenderingStrategyLab,
  RouteLoadingLab,
  StreamingDashboardLab,
} from "./rendering-labs";
import {
  BrowserPipelineLab,
  LayoutReadWriteLab,
  MainThreadLab,
  MemoryLifecycleLab,
  PerformanceBudgetLab,
  RenderingChangeLab,
  WebVitalsLab,
} from "./browser-performance-labs";
import {
  AssetReleaseLab,
  BundleGraphLab,
  CompressionDeliveryLab,
  DeliveryScaleLab,
  EdgeDeliveryLab,
  MediaDeliveryLab,
  ResourcePriorityLab,
  TransportDeliveryLab,
} from "./resource-delivery-labs";
import {
  ChartAggregationLab,
  CursorPaginationLab,
  DatasetFilterLab,
  DatasetRetentionLab,
  DatasetWorkerLab,
  FixedVirtualListLab,
  ProgressiveFeedLab,
  VariableHeightLab,
} from "./large-datasets-labs";
import {
  AccessibleReorderLab,
  ComponentContractLab,
  ContainerLayoutLab,
  DesignReleaseLab,
  DesignTokenLab,
  HeadlessDisclosureLab,
  InputOwnershipLab,
  ReusableFormLab,
} from "./ui-architecture-labs";
import {
  AccessibleComboboxLab,
  AccessibleErrorSummaryLab,
  ActionMenuLab,
  ContrastInspectionLab,
  KeyboardTabsLab,
  LiveAnnouncementLab,
  ModalFocusLab,
  ReflowMotionLab,
  SemanticNameLab,
} from "./inclusive-experience-labs";
import {
  DirectionLayoutLab,
  LanguageSwitchLab,
  LocaleNegotiationLab,
  LocaleSearchLab,
  LocalizedDeliveryLab,
  MessageCatalogLab,
  NumberFormattingLab,
  PluralRulesLab,
  TimeZoneLab,
} from "./localization-labs";
import {
  ArchitectureImpactLab,
  BoundaryWorkshop,
  ProviderSwitchLab,
  SolidWorkshop,
} from "./architecture-labs";
import { HttpExchangeLab, HttpVersionLab, TcpHandshakeLab, TlsHandshakeLab } from "./http-labs";
import {
  BrowserRequestLab,
  DnsResolutionLab,
  PacketJourneyLab,
  UrlExplorer,
} from "./web-fundamentals-labs";

function Note({ children, title = "Engineering note" }: { children: ReactNode; title?: string }) {
  return <Callout title={title}>{children}</Callout>;
}

export const handbookComponents: MDXComponents = {
  Note,
  Callout,
  Accordion,
  Accordions,
  Tabs,
  Step,
  Steps,
  Card,
  Cards,
  FileTree,
  File,
  Folder,
  YouTubeVideo,
  ConceptFlow,
  CatalogStrategyLab,
  SystemDesignFlowLab,
  ArchitectureMap,
  SearchStateLab,
  RequirementsStory,
  CartOwnershipLab,
  CheckoutMachineLab,
  StateHomeLab,
  NormalizationLab,
  ContractValidationLab,
  ApiContractLab,
  ApiExchangeLab,
  ApiIntegrationLab,
  ApiPayloadLab,
  ApiWorkspaceLab,
  InputRateLab,
  PartialBoardLab,
  RequestScheduleLab,
  RetryPolicyLab,
  SearchRaceLab,
  CacheEvictionLab,
  CacheInvalidationLab,
  CacheKeyLab,
  HttpCacheLab,
  StaleRefreshLab,
  AcknowledgementOrderLab,
  ConflictResolutionLab,
  IdempotencyLab,
  MutationFeedbackLab,
  ReadYourWritesLab,
  RollbackMutationLab,
  TemporaryTaskLab,
  ComponentBoundaryLab,
  HydrationLab,
  NavigationHistoryLab,
  RegenerationLab,
  RenderingStrategyLab,
  RouteLoadingLab,
  StreamingDashboardLab,
  BrowserPipelineLab,
  LayoutReadWriteLab,
  MainThreadLab,
  MemoryLifecycleLab,
  PerformanceBudgetLab,
  RenderingChangeLab,
  WebVitalsLab,
  AssetReleaseLab,
  BundleGraphLab,
  CompressionDeliveryLab,
  DeliveryScaleLab,
  EdgeDeliveryLab,
  MediaDeliveryLab,
  ResourcePriorityLab,
  TransportDeliveryLab,
  ChartAggregationLab,
  CursorPaginationLab,
  DatasetFilterLab,
  DatasetRetentionLab,
  DatasetWorkerLab,
  FixedVirtualListLab,
  ProgressiveFeedLab,
  VariableHeightLab,
  AccessibleReorderLab,
  ComponentContractLab,
  ContainerLayoutLab,
  DesignReleaseLab,
  DesignTokenLab,
  HeadlessDisclosureLab,
  InputOwnershipLab,
  ReusableFormLab,
  AccessibleComboboxLab,
  AccessibleErrorSummaryLab,
  ActionMenuLab,
  ContrastInspectionLab,
  KeyboardTabsLab,
  LiveAnnouncementLab,
  ModalFocusLab,
  ReflowMotionLab,
  SemanticNameLab,
  DirectionLayoutLab,
  LanguageSwitchLab,
  LocaleNegotiationLab,
  LocaleSearchLab,
  LocalizedDeliveryLab,
  MessageCatalogLab,
  NumberFormattingLab,
  PluralRulesLab,
  TimeZoneLab,
  ArchitectureImpactLab,
  BoundaryWorkshop,
  ProviderSwitchLab,
  SolidWorkshop,
  CapacityEstimateLab,
  LatencyPercentileLab,
  RequestJourney: BrowserRequestLab,
  PacketJourneyLab,
  UrlExplorer,
  DnsResolutionLab,
  HttpExchangeLab,
  TcpHandshakeLab,
  TlsHandshakeLab,
  HttpVersionLab,
  StepVisualizer,
  PredictOutput,
  CodePlayground,
  PracticeChallenge,
  pre: CopyablePre,
  KnowledgeCheck,
  table: ({ children, ...props }) => (
    <div className="mdx-table-scroll" role="region" aria-label="Comparison table" tabIndex={0}>
      <table {...props}>{children}</table>
    </div>
  ),
};
