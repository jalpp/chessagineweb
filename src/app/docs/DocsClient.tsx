"use client";
import { usePageReady } from "@/hooks/usePageReady";
import React, { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Container,
  Tab,
  Tabs,
  CssBaseline,
} from "@mui/material";

import { TabPanel } from "@/componets/tabs/tab";
import { renderFAQ } from "@/componets/docs/RenderFaq";
import { renderHeader } from "@/componets/docs/RenderChessAgineHeader";
import { renderFeatures } from "@/componets/docs/RenderFeatures";
import MCPdocs from "@/componets/docs/RenderMCPDocs";
import RenderCredits from "@/componets/docs/RenderCredits";
import RenderSupport from "@/componets/docs/RenderSupport";

const TABS = ["Features", "FAQ", "ChessAgine MCP", "Support", "Credits & Thanks"];



const ChessAgineDocumentation = () => {
  usePageReady();
  const [selectedTab, setSelectedTab] = useState(0);

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setSelectedTab(newValue);
  };

  return (
    <>
      <CssBaseline />
      <Container maxWidth="lg">
        <Box sx={{ py: 4 }}>
          {renderHeader()}

          <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
            <Tabs
              value={selectedTab}
              onChange={handleTabChange}
              indicatorColor="primary"
              textColor="primary"
              variant="scrollable"
              scrollButtons="auto"
            >
              {TABS.map((label) => (
                <Tab key={label} label={label} />
              ))}
            </Tabs>
          </Box>

          <TabPanel value={selectedTab} index={0}>
            {renderFeatures()}
          </TabPanel>

          <TabPanel value={selectedTab} index={1}>
            {renderFAQ()}
          </TabPanel>

          <TabPanel value={selectedTab} index={2}>
            <MCPdocs />
          </TabPanel>

          <TabPanel value={selectedTab} index={3}>
            <RenderSupport />
          </TabPanel>

          <TabPanel value={selectedTab} index={4}>
            <RenderCredits />
          </TabPanel>

        </Box>
      </Container>
    </>
  );
};

export default ChessAgineDocumentation;