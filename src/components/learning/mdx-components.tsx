import { useId, type ReactNode } from "react";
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
import {
  AccessDecisionLab,
  BrowserProtectionLab,
  CookieBoundaryLab,
  IdentityFlowLab,
  OutboundBoundaryLab,
  PrivacyPayloadLab,
  RequestProtectionLab,
  SafeRenderingLab,
  SessionLifecycleLab,
} from "./security-labs";
import {
  BackpressureLab,
  EventOrderingLab,
  PresenceLab,
  ReconnectLab,
  TransportLab,
} from "./realtime-labs";
import { OfflineReadLab, OfflineQueueLab, StorageSafetyLab, WorkerUpdateLab } from "./offline-labs";
import {
  AdaptiveMediaLab,
  FileValidationLab,
  ResumableChunkLab,
  UploadProgressLab,
} from "./media-transfer-labs";
import {
  ContractFailureLab,
  FlakyWaitLab,
  ReleaseGateLab,
  TestPortfolioLab,
} from "./testing-strategy-labs";
import {
  AlertPrivacyLab,
  LatencyTailLab,
  SloBudgetLab,
  TraceJourneyLab,
} from "./observability-labs";
import {
  ExperimentLab,
  KillSwitchLab,
  PercentageRolloutLab,
  RolloutGuardrailLab,
} from "./rollout-labs";
import {
  ArchitectureDecisionLab,
  CompatibilityLab,
  DebtRiskLab,
  ReleaseReadinessLab,
} from "./evolution-labs";
import {
  AutocompleteKeyboardLab,
  DebounceBudgetLab,
  SearchRaceLabCase,
  SearchStatesLab,
} from "./autocomplete-labs";
import {
  FeedCapacityLab,
  FeedEngagementLab,
  FeedPaginationLab,
  FeedRealtimeLab,
} from "./social-feed-labs";
import { MessagingDeliveryLab } from "./messaging-labs";
import { AnalyticsDashboardLab } from "./analytics-dashboard-lab";
import { EcommerceCheckoutLab } from "./ecommerce-checkout-lab";
import { CollaborativeEditorLab } from "./collaborative-editor-lab";
import { ComplexFormsLab } from "./complex-forms-lab";
import { BrowserInteropLab } from "./browser-interop-lab";
import { ReusableButtonLab } from "./component-contract-lab";
import { TaskBoardLab } from "./task-board-lab";
import { TenantAccessLab } from "./tenant-access-lab";
import { ResumableTransferLab } from "./resumable-transfer-lab";
import { StreamingChatLab } from "./streaming-chat-lab";
import { ArchitectureTradeoffLab } from "./architecture-tradeoff-lab";
import { HttpExchangeLab, HttpVersionLab, TcpHandshakeLab, TlsHandshakeLab } from "./http-labs";
import {
  BrowserRequestLab,
  DnsResolutionLab,
  PacketJourneyLab,
  UrlExplorer,
} from "./web-fundamentals-labs";

function AccessibleTable({ children, ...props }: { children?: ReactNode }) {
  const id = useId();
  return (
    <div
      className="mdx-table-scroll"
      role="region"
      aria-label={`Comparison table ${id}`}
      tabIndex={0}
    >
      <table {...props}>{children}</table>
    </div>
  );
}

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
  AccessDecisionLab,
  BrowserProtectionLab,
  CookieBoundaryLab,
  IdentityFlowLab,
  OutboundBoundaryLab,
  PrivacyPayloadLab,
  RequestProtectionLab,
  SafeRenderingLab,
  SessionLifecycleLab,
  BackpressureLab,
  EventOrderingLab,
  PresenceLab,
  ReconnectLab,
  TransportLab,
  OfflineReadLab,
  OfflineQueueLab,
  StorageSafetyLab,
  WorkerUpdateLab,
  AdaptiveMediaLab,
  FileValidationLab,
  ResumableChunkLab,
  UploadProgressLab,
  ContractFailureLab,
  FlakyWaitLab,
  ReleaseGateLab,
  TestPortfolioLab,
  AlertPrivacyLab,
  LatencyTailLab,
  SloBudgetLab,
  TraceJourneyLab,
  ExperimentLab,
  KillSwitchLab,
  PercentageRolloutLab,
  RolloutGuardrailLab,
  ArchitectureDecisionLab,
  CompatibilityLab,
  DebtRiskLab,
  ReleaseReadinessLab,
  AutocompleteKeyboardLab,
  DebounceBudgetLab,
  SearchRaceLabCase,
  SearchStatesLab,
  FeedPaginationLab,
  FeedEngagementLab,
  FeedRealtimeLab,
  FeedCapacityLab,
  MessagingDeliveryLab,
  AnalyticsDashboardLab,
  EcommerceCheckoutLab,
  CollaborativeEditorLab,
  ComplexFormsLab,
  BrowserInteropLab,
  ReusableButtonLab,
  TaskBoardLab,
  TenantAccessLab,
  ResumableTransferLab,
  StreamingChatLab,
  ArchitectureTradeoffLab,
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
  table: AccessibleTable,
};
