'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Enums as CoreEnums,
  RenderingEngine,
  type Types,
} from '@cornerstonejs/core';
import {
  Enums as ToolEnums,
  EllipticalROITool,
  LengthTool,
  PanTool,
  PlanarFreehandROITool,
  RectangleROITool,
  StackScrollTool,
  ToolGroupManager,
  WindowLevelTool,
  ZoomTool,
} from '@cornerstonejs/tools';
import { createImageIdsAndCacheMetadata } from '@/lib/cornerstone/dicomweb';
import { initCornerstone } from '@/lib/cornerstone/initCornerstone';
import {
  DEFAULT_STUDY,
  type StudyConfig,
  type ViewerTool,
} from '@/lib/cornerstone/viewerConfig';

const { ViewportType } = CoreEnums;
const { MouseBindings } = ToolEnums;

const PRIMARY_TOOL_NAMES: Record<ViewerTool, string> = {
  windowLevel: WindowLevelTool.toolName,
  length: LengthTool.toolName,
  rectangleROI: RectangleROITool.toolName,
  ellipticalROI: EllipticalROITool.toolName,
  freehandROI: PlanarFreehandROITool.toolName,
};
const PRIMARY_TOOL_LIST = Object.values(PRIMARY_TOOL_NAMES);

export type ViewerStatus = 'idle' | 'loading' | 'ready' | 'error';

export function useCornerstoneViewer(study: StudyConfig = DEFAULT_STUDY) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<RenderingEngine | null>(null);
  const toolGroupIdRef = useRef(createId('tool-group'));
  const renderingEngineIdRef = useRef(createId('rendering-engine'));
  const viewportIdRef = useRef(createId('viewport'));
  const initialImageIndexRef = useRef(0);
  const activeToolRef = useRef<ViewerTool>('windowLevel');

  const [activeTool, setActiveTool] = useState<ViewerTool>('windowLevel');
  const [status, setStatus] = useState<ViewerStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [retryToken, setRetryToken] = useState(0);

  activeToolRef.current = activeTool;

  useEffect(() => {
    const element = viewportRef.current;

    if (!element) {
      return;
    }

    let cancelled = false;
    let resizeObserver: ResizeObserver | null = null;
    let shouldDestroyToolGroup = false;
    const toolGroupId = toolGroupIdRef.current;

    const setupViewer = async () => {
      try {
        setStatus('loading');
        setErrorMessage('');

        element.oncontextmenu = (event) => event.preventDefault();

        await initCornerstone();

        if (cancelled) {
          return;
        }

        const renderingEngineId = renderingEngineIdRef.current;
        const viewportId = viewportIdRef.current;

        if (ToolGroupManager.getToolGroup(toolGroupId)) {
          ToolGroupManager.destroyToolGroup(toolGroupId);
        }

        const renderingEngine = new RenderingEngine(renderingEngineId);
        engineRef.current = renderingEngine;

        renderingEngine.enableElement({
          viewportId,
          element,
          type: ViewportType.STACK,
        });

        const viewport = renderingEngine.getViewport(
          viewportId
        ) as Types.IStackViewport;
        const imageIds = await createImageIdsAndCacheMetadata(study);

        if (cancelled) {
          return;
        }

        if (imageIds.length === 0) {
          throw new Error('No DICOM instances were returned for the configured study.');
        }

        initialImageIndexRef.current = Math.floor(imageIds.length / 2);

        const toolGroup = ToolGroupManager.createToolGroup(toolGroupId);

        if (!toolGroup) {
          throw new Error('Unable to create the Cornerstone tool group.');
        }

        shouldDestroyToolGroup = true;

        toolGroup.addTool(WindowLevelTool.toolName);
        toolGroup.addTool(LengthTool.toolName);
        toolGroup.addTool(RectangleROITool.toolName);
        toolGroup.addTool(EllipticalROITool.toolName);
        toolGroup.addTool(PlanarFreehandROITool.toolName);
        toolGroup.addTool(PanTool.toolName);
        toolGroup.addTool(ZoomTool.toolName);
        toolGroup.addTool(StackScrollTool.toolName);

        toolGroup.addViewport(viewportId, renderingEngineId);
        toolGroup.setToolActive(StackScrollTool.toolName);
        toolGroup.setToolActive(PanTool.toolName, {
          bindings: [{ mouseButton: MouseBindings.Auxiliary }],
        });
        toolGroup.setToolActive(ZoomTool.toolName, {
          bindings: [{ mouseButton: MouseBindings.Secondary }],
        });

        applyPrimaryToolBinding(
          toolGroup,
          PRIMARY_TOOL_LIST,
          activeToolRef.current
        );

        await Promise.resolve(
          viewport.setStack(imageIds, initialImageIndexRef.current)
        );

        if (cancelled) {
          return;
        }

        viewport.render();

        resizeObserver = new ResizeObserver(() => {
          renderingEngine.resize(true, true);
        });
        resizeObserver.observe(element);

        setStatus('ready');
      } catch (error) {
        if (cancelled) {
          return;
        }

        console.error(error);
        setStatus('error');
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Cornerstone viewer initialization failed.'
        );
      }
    };

    setupViewer();

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();

      if (shouldDestroyToolGroup) {
        ToolGroupManager.destroyToolGroup(toolGroupId);
      }

      engineRef.current?.destroy();
      engineRef.current = null;
    };
  }, [retryToken, study]);

  useEffect(() => {
    const toolGroup = ToolGroupManager.getToolGroup(toolGroupIdRef.current);

    if (!toolGroup) {
      return;
    }

    applyPrimaryToolBinding(toolGroup, PRIMARY_TOOL_LIST, activeTool);
  }, [activeTool]);

  const resetView = async () => {
    const viewport = engineRef.current?.getViewport(
      viewportIdRef.current
    ) as Types.IStackViewport | undefined;

    if (!viewport) {
      return;
    }

    viewport.resetCamera();
    await Promise.resolve(viewport.setImageIdIndex(initialImageIndexRef.current));
    viewport.render();
  };

  const retry = () => {
    engineRef.current?.destroy();
    engineRef.current = null;
    setRetryToken((value) => value + 1);
  };

  return {
    viewportRef,
    activeTool,
    setActiveTool,
    status,
    errorMessage,
    resetView,
    retry,
  };
}

type ToolGroup = NonNullable<ReturnType<typeof ToolGroupManager.getToolGroup>>;

function applyPrimaryToolBinding(
  toolGroup: ToolGroup,
  primaryTools: string[],
  activeTool: ViewerTool
) {
  for (const toolName of primaryTools) {
    toolGroup.setToolPassive(toolName);
  }

  toolGroup.setToolActive(PRIMARY_TOOL_NAMES[activeTool], {
    bindings: [{ mouseButton: MouseBindings.Primary }],
  });
}

function createId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}
