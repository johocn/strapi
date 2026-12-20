import React from "react";
import { ConfigProvider } from "antd";
import zhCN from "antd/locale/zh_CN";
import { Routes, Route } from "react-router-dom";
import { PluginLayout, PermissionProvider, usePermissions } from "../components/Layout";
import OrdersPage from "./OrdersPage";
import OverduePage from "./OverduePage";
import InventoryPage from "./InventoryPage";
import PaymentsPage from "./PaymentsPage";
import CatalogPage from "./CatalogPage";
import CustomersPage from "./CustomersPage";
import MessagesPage from "./MessagesPage";
import ContentPage from "./ContentPage";

const FullOnly = ({ children }: { children: React.ReactNode }) => {
  const permissions = usePermissions();
  if (permissions.loading) return null;
  if (!permissions.canFull) {
    return (
      <div style={{ padding: 24 }}>无权限访问：逾期处置仅限运营管理员。</div>
    );
  }
  return <>{children}</>;
};

const App = () => (
  <ConfigProvider
    locale={zhCN}
    theme={{ token: { colorPrimary: "#2563EB", borderRadius: 6 } }}
  >
    <PermissionProvider>
      <PluginLayout>
        <Routes>
          <Route index element={<OrdersPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route
            path="overdue"
            element={
              <FullOnly>
                <OverduePage />
              </FullOnly>
            }
          />
          <Route path="inventory" element={<InventoryPage />} />
          <Route path="payments" element={<PaymentsPage />} />
          <Route path="catalog" element={<CatalogPage />} />
          <Route path="customers" element={<CustomersPage />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="content" element={<ContentPage />} />
          <Route path="*" element={<div>页面建设中</div>} />
        </Routes>
      </PluginLayout>
    </PermissionProvider>
  </ConfigProvider>
);

export default App;
