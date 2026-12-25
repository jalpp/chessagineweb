"use client";

import { isValidElement, useEffect, useState, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Alert,
  Box,
  Button,
  Divider,
  Link,
  Paper,
  Typography,
} from "@mui/material";

function getPlainText(children: ReactNode): string {
  if (typeof children === "string" || typeof children === "number") {
    return String(children);
  }

  if (Array.isArray(children)) {
    return children.map(getPlainText).join("");
  }

  if (isValidElement<{ children?: ReactNode }>(children)) {
    return getPlainText(children.props.children);
  }

  return "";
}

function headingId(children: ReactNode): string {
  return getPlainText(children)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

const MarkdownCodeBlock = ({ code }: { code: string }) => {
  const [copyStatus, setCopyStatus] = useState("Copy");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopyStatus("Copied!");
    } catch (error) {
      console.error("Unable to copy the MCP configuration.", error);
      setCopyStatus("Copy failed");
    }

    window.setTimeout(() => setCopyStatus("Copy"), 2000);
  };

  return (
    <Paper
      variant="outlined"
      sx={{ position: "relative", mb: 2, overflow: "auto", bgcolor: "action.hover" }}
    >
      <Box
        component="pre"
        sx={{
          m: 0,
          p: 2,
          pr: 9,
          fontFamily: "monospace",
          fontSize: "0.875rem",
          whiteSpace: "pre",
        }}
      >
        <code>{code}</code>
      </Box>
      <Button
        size="small"
        onClick={handleCopy}
        aria-label="Copy code block"
        sx={{ position: "absolute", top: 8, right: 8, minWidth: "auto" }}
      >
        {copyStatus}
      </Button>
    </Paper>
  );
};

const markdownComponents: Components = {
  h1({ children }) {
    return (
      <Typography
        id={headingId(children)}
        component="h1"
        variant="h4"
        fontWeight={700}
        gutterBottom
      >
        {children}
      </Typography>
    );
  },
  h2({ children }) {
    return (
      <Typography
        id={headingId(children)}
        component="h2"
        variant="h5"
        fontWeight={700}
        sx={{ mt: 4, mb: 2, scrollMarginTop: 16 }}
      >
        {children}
      </Typography>
    );
  },
  h3({ children }) {
    return (
      <Typography
        id={headingId(children)}
        component="h3"
        variant="h6"
        fontWeight={600}
        sx={{ mt: 3, mb: 1.5, scrollMarginTop: 16 }}
      >
        {children}
      </Typography>
    );
  },
  h4({ children }) {
    return (
      <Typography component="h4" variant="subtitle1" fontWeight={600}>
        {children}
      </Typography>
    );
  },
  p({ children }) {
    return (
      <Typography component="p" variant="body1" sx={{ mb: 2, lineHeight: 1.7 }}>
        {children}
      </Typography>
    );
  },
  a({ href, children }) {
    const isAnchor = href?.startsWith("#");
    return (
      <Link
        href={href}
        target={isAnchor ? undefined : "_blank"}
        rel={isAnchor ? undefined : "noopener noreferrer"}
      >
        {children}
      </Link>
    );
  },
  ul({ children }) {
    return (
      <Box component="ul" sx={{ pl: 3, mb: 2, "& li": { mb: 0.5 } }}>
        {children}
      </Box>
    );
  },
  ol({ children }) {
    return (
      <Box component="ol" sx={{ pl: 3, mb: 2, "& li": { mb: 0.5 } }}>
        {children}
      </Box>
    );
  },
  li({ children }) {
    return <Box component="li">{children}</Box>;
  },
  blockquote({ children }) {
    return (
      <Paper
        component="blockquote"
        variant="outlined"
        sx={{ m: 0, mb: 2, p: 2, borderLeft: 4, borderLeftColor: "primary.main" }}
      >
        {children}
      </Paper>
    );
  },
  code({ children, className }) {
    const code = String(children).replace(/\n$/, "");

    if (className?.startsWith("language-")) {
      return <MarkdownCodeBlock code={code} />;
    }

    return (
      <Box
        component="code"
        sx={{
          px: 0.5,
          py: 0.25,
          borderRadius: 0.5,
          bgcolor: "action.hover",
          fontFamily: "monospace",
          overflowWrap: "anywhere",
        }}
      >
        {children}
      </Box>
    );
  },
  pre({ children }) {
    return <>{children}</>;
  },
  table({ children }) {
    return (
      <Box
        sx={{
          overflowX: "auto",
          mb: 2,
          "& table": { width: "100%", borderCollapse: "collapse" },
          "& th, & td": {
            border: 1,
            borderColor: "divider",
            p: 1,
            textAlign: "left",
            verticalAlign: "top",
          },
        }}
      >
        <table>{children}</table>
      </Box>
    );
  },
  th({ children }) {
    return <Box component="th" sx={{ bgcolor: "action.hover" }}>{children}</Box>;
  },
  td({ children }) {
    return <Box component="td">{children}</Box>;
  },
  hr() {
    return <Divider sx={{ my: 3 }} />;
  },
};

const MCPdocs = () => {
  const [markdown, setMarkdown] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch("/static/chessagine-mcp-clients.md", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Unable to load MCP setup instructions (${response.status}).`);
        }

        return response.text();
      })
      .then((content) => {
        if (!content.trim()) {
          throw new Error("The MCP setup instructions are empty.");
        }

        setMarkdown(content);
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        setLoadError(
          error instanceof Error
            ? error.message
            : "Unable to load the MCP setup instructions.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  if (isLoading) {
    return <Alert severity="info">Loading MCP client setup instructions…</Alert>;
  }

  if (loadError) {
    return <Alert severity="error">{loadError}</Alert>;
  }

  return (
    <Box sx={{ py: 2, "& > :first-of-type": { mt: 0 } }}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
        {markdown}
      </ReactMarkdown>
    </Box>
  );
};

export default MCPdocs;
