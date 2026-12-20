import React, { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Drawer,
  Form,
  Input,
  InputNumber,
  Popconfirm,
  Segmented,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import { ReloadOutlined, ScanOutlined } from "@ant-design/icons";
import { StatusTag } from "../components/StatusTag";
import { PhotoUploader } from "../components/PhotoUploader";
import { usePermissions } from "../components/Layout";
import { errorMessage, useTireApi } from "../utils/api";
import {
  DISPOSAL_METHOD_TEXT,
  HOLD_STATUS_COLOR,
  HOLD_STATUS_TEXT,
  PAYMENT_METHOD_TEXT,
  dateText,
  dateTimeText,
  money,
  yuanToCents,
} from "../utils/constants";

const { Text } = Typography;

const TABS = [
  { value: "overdue", label: "已逾期" },
  { value: "notice", label: "已催告" },
  { value: "pending_disposal", label: "待处置" },
  { value: "disposed", label: "已处置" },
];

type DrawerState = { orderNo?: string; id?: number } | null;

const OverduePage = () => {
  const api = useTireApi();
  const { canFull, canPayment } = usePermissions();
  const [tab, setTab] = useState("overdue");
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [detail, setDetail] = useState<any>(null);
  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [submitting, setSubmitting] = useState(false);
  const [photos, setPhotos] = useState<File[]>([]);
  const [funds, setFunds] = useState<any[]>([]);
  const [fundLoading, setFundLoading] = useState(false);

  const load = async (nextPage = page, nextTab = tab) => {
    setLoading(true);
    try {
      const result = await api.listOrders({
        status: nextTab,
        page: nextPage,
        pageSize: 20,
      });
      setRows(Array.isArray(result?.data) ? result.data : []);
      setTotal(Number(result?.pagination?.total) || 0);
      setPage(nextPage);
    } catch (error) {
      message.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const loadFunds = async () => {
    setFundLoading(true);
    try {
      const result = await api.listHoldFunds({ page: 1, pageSize: 20 });
      setFunds(Array.isArray(result?.data) ? result.data : []);
    } catch (error) {
      message.error(errorMessage(error));
    } finally {
      setFundLoading(false);
    }
  };

  useEffect(() => {
    load(1, tab);
  }, [tab]);

  useEffect(() => {
    loadFunds();
  }, []);

  const openDetail = async (row: any) => {
    setDrawer({ id: row.id, orderNo: row.orderNo });
    setPhotos([]);
    try {
      const order = await api.getOrder(row.id);
      setDetail(order);
    } catch (error) {
      message.error(errorMessage(error));
    }
  };

  const refreshDetail = async () => {
    if (!drawer?.id) return;
    try {
      const order = await api.getOrder(drawer.id);
      setDetail(order);
      await load(page, tab);
    } catch (error) {
      message.error(errorMessage(error));
    }
  };

  const uploadProof = async (): Promise<number[]> => {
    if (photos.length === 0) return [];
    const uploaded = await api.uploadImages(photos);
    if (uploaded.length !== photos.length) {
      throw new Error("部分凭证上传失败，请重试");
    }
    return uploaded.map((item) => item.id);
  };

  const runAction = async (action: string, body: any, successText: string) => {
    if (!drawer?.id) return;
    setSubmitting(true);
    try {
      const proofIds = await uploadProof();
      const payload = proofIds.length > 0 ? { ...body, proofIds } : body;
      await api.orderAction(drawer.id, action, payload);
      message.success(successText);
      setPhotos([]);
      await refreshDetail();
    } catch (error) {
      message.error(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const quote = detail?.overdue?.billing;
  const settlement = detail?.overdue?.settlement;
  const status = String(detail?.status || "");

  const columns = [
    {
      title: "订单号",
      dataIndex: "orderNo",
      render: (value: string) => <Text copyable>{value}</Text>,
    },
    { title: "客户", dataIndex: "customerName", render: (v: string) => v || "-" },
    { title: "车牌", dataIndex: "plateNo", render: (v: string) => v || "-" },
    {
      title: "状态",
      dataIndex: "status",
      render: (value: string) => <StatusTag status={value} />,
    },
    {
      title: "免费期结束",
      dataIndex: "freeUntil",
      render: (value: string, row: any) => dateText(value || row.expireAt),
    },
    {
      title: "逾期天数",
      dataIndex: "overdueDays",
      render: (value: number) => (Number(value) > 0 ? `${value} 天` : "-"),
    },
    {
      title: "应计逾期费",
      dataIndex: "overdueFee",
      render: (value: number) => money(value),
    },
    {
      title: "未结逾期费",
      render: (_: any, row: any) =>
        money(
          Math.max(
            0,
            Number(row.overdueFeePayable) - Number(row.overdueFeePaid)
          )
        ),
    },
    {
      title: "操作",
      render: (_: any, row: any) => (
        <Button size="small" type="link" onClick={() => openDetail(row)}>
          查看/处理
        </Button>
      ),
    },
  ];

  const fundColumns = [
    { title: "订单号", dataIndex: "orderNo" },
    { title: "挂账金额", dataIndex: "amount", render: (v: number) => money(v) },
    {
      title: "已申领",
      dataIndex: "claimedAmount",
      render: (v: number) => money(v),
    },
    {
      title: "状态",
      dataIndex: "status",
      render: (value: string) => (
        <Tag color={HOLD_STATUS_COLOR[value] || "default"}>
          {HOLD_STATUS_TEXT[value] || value}
        </Tag>
      ),
    },
    { title: "保留至", dataIndex: "expireAt", render: (v: string) => dateText(v) },
    {
      title: "操作",
      render: (_: any, row: any) =>
        canFull && row.status === "held" ? (
          <Popconfirm
            title={`确认客户已领取 ${money(
              Math.max(0, Number(row.amount) - Number(row.claimedAmount))
            )}？`}
            onConfirm={async () => {
              try {
                await api.claimHoldFund(row.id, {});
                message.success("已标记申领");
                await loadFunds();
              } catch (error) {
                message.error(errorMessage(error));
              }
            }}
          >
            <Button size="small" type="link">
              标记申领
            </Button>
          </Popconfirm>
        ) : (
          <Text type="secondary">-</Text>
        ),
    },
  ];

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <Card
        title="逾期与处置"
        extra={
          <Space>
            <Segmented
              value={tab}
              options={TABS}
              onChange={(value) => {
                setTab(String(value));
                setPage(1);
              }}
            />
            {canFull ? (
              <Button
                icon={<ScanOutlined />}
                onClick={async () => {
                  try {
                    const result = await api.scanOverdue();
                    message.success(
                      `扫描完成（起始日 ${result?.autoStartDate || "-"}）：新逾期 ${
                        result?.overdue || 0
                      } 单，提醒 ${result?.reminders || 0} 条，跳过老单 ${
                        result?.skippedLegacy || 0
                      } 单`
                    );
                    await load(1, tab);
                  } catch (error) {
                    message.error(errorMessage(error));
                  }
                }}
              >
                立即扫描
              </Button>
            ) : null}
            <Button icon={<ReloadOutlined />} onClick={() => load(page, tab)}>
              刷新
            </Button>
          </Space>
        }
      >
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 12 }}
          message="上线闸门：自动推进仅对「起始日之后入库」的订单生效"
          description="上线前入库的老订单不会被自动推进，只能人工操作；若提示缺少条款版本或协议同意时间，请先补录 agreementVersion 再催告/处置。"
        />
        <Table
          rowKey="id"
          size="small"
          loading={loading}
          dataSource={rows}
          columns={columns as any}
          pagination={{
            current: page,
            pageSize: 20,
            total,
            onChange: (next) => load(next, tab),
          }}
        />
      </Card>

      <Card
        title="处置挂账（保留 1 年，可申领）"
        extra={
          <Button icon={<ReloadOutlined />} onClick={loadFunds}>
            刷新
          </Button>
        }
      >
        <Table
          rowKey="id"
          size="small"
          loading={fundLoading}
          dataSource={funds}
          columns={fundColumns as any}
          pagination={false}
        />
      </Card>

      <Drawer
        open={!!drawer}
        width={680}
        title={`逾期处置 · ${detail?.orderNo || ""}`}
        onClose={() => {
          setDrawer(null);
          setDetail(null);
        }}
      >
        {detail ? (
          <Space direction="vertical" size={16} style={{ width: "100%" }}>
            <Descriptions size="small" column={2} bordered>
              <Descriptions.Item label="状态">
                <StatusTag status={detail.status} />
              </Descriptions.Item>
              <Descriptions.Item label="客户">
                {detail.customerName || "-"}（{detail.phone || "-"}）
              </Descriptions.Item>
              <Descriptions.Item label="车牌">
                {detail.plateNo || "-"}
              </Descriptions.Item>
              <Descriptions.Item label="免费期">
                {quote?.freeDays || detail.freeDays || 180} 天，至{" "}
                {dateText(quote?.freeUntil || detail.freeUntil || detail.expireAt)}
              </Descriptions.Item>
              <Descriptions.Item label="逾期天数">
                {quote?.days ?? detail.overdueDays ?? 0} 天（宽限 {quote?.graceDays || 7} 天）
              </Descriptions.Item>
              <Descriptions.Item label="应计逾期费">
                {money(quote?.fee ?? detail.overdueFee)}
                （单套 {money(quote?.feePerSet)}，封顶 {money(quote?.capPerSet)}）
              </Descriptions.Item>
              <Descriptions.Item label="未结保管费">
                {money(settlement?.storageUnpaid)}
              </Descriptions.Item>
              <Descriptions.Item label="未结逾期费">
                {money(settlement?.overdueUnpaid)}
              </Descriptions.Item>
              <Descriptions.Item label="协议版本">
                {detail.agreementVersionInbound ||
                  detail.agreementVersionOrder ||
                  "-"}
              </Descriptions.Item>
              <Descriptions.Item label="协议同意时间">
                {dateTimeText(detail.agreementAcceptedAt)}
              </Descriptions.Item>
              {detail.noticeDeadline ? (
                <Descriptions.Item label="催告履行期至">
                  {dateText(detail.noticeDeadline)}
                </Descriptions.Item>
              ) : null}
              {detail.disposedAt ? (
                <Descriptions.Item label="处置时间">
                  {dateTimeText(detail.disposedAt)}
                </Descriptions.Item>
              ) : null}
            </Descriptions>

            {status === "overdue" || status === "notice" ? (
              <Card size="small" title="取货结算（后台记账）">
                <Space wrap>
                  <Select
                    value={detail.paymentMethod || "store_pay"}
                    style={{ width: 160 }}
                    options={Object.entries(PAYMENT_METHOD_TEXT)
                      .filter(([key]) => key !== "disposal")
                      .map(([value, label]) => ({ value, label }))}
                    onChange={(value) => setDetail({ ...detail, paymentMethod: value })}
                  />
                  <Button
                    type="primary"
                    disabled={!canPayment}
                    loading={submitting}
                    onClick={() =>
                      runAction(
                        "overdue/settle",
                        { paymentMethod: detail.paymentMethod || "store_pay" },
                        "取货结算完成"
                      )
                    }
                  >
                    结算并登记收款
                  </Button>
                </Space>
                <Text type="secondary" style={{ display: "block", marginTop: 8 }}>
                  收款方式由取货人选择，微信/到店/现金均为后台记账，不触发线上支付回调。
                </Text>
              </Card>
            ) : null}

            {canFull && ["stored", "overdue"].includes(status) ? (
              <Card size="small" title="逾期费减免（仅运营管理员，必须留痕）">
                <Form
                  layout="inline"
                  onFinish={(values) =>
                    runAction(
                      "overdue/deduct",
                      {
                        amount: yuanToCents(values.amountYuan),
                        reason: values.reason,
                      },
                      "减免已登记"
                    )
                  }
                >
                  <Form.Item
                    name="amountYuan"
                    label="减免金额"
                    rules={[{ required: true, message: "请输入金额" }]}
                  >
                    <InputNumber min={0.01} precision={2} suffix="元" />
                  </Form.Item>
                  <Form.Item
                    name="reason"
                    label="原因"
                    rules={[{ required: true, message: "请填写原因" }]}
                  >
                    <Input placeholder="减免依据/审批说明" style={{ width: 220 }} />
                  </Form.Item>
                  <Button htmlType="submit" loading={submitting}>
                    登记减免
                  </Button>
                </Form>
                {(detail.overdueDeductions || []).length > 0 ? (
                  <div style={{ marginTop: 8 }}>
                    {(detail.overdueDeductions || []).map((item: any, index: number) => (
                      <Text key={index} type="secondary" style={{ display: "block" }}>
                        {dateTimeText(item.at)} · {item.operatorName || "-"} 减免{" "}
                        {money(item.deductedAmount)}（{item.reason}）
                      </Text>
                    ))}
                  </div>
                ) : null}
              </Card>
            ) : null}

            {canFull && status === "overdue" ? (
              <Card size="small" title="发送书面催告（需上传凭证）">
                <PhotoUploader onChange={setPhotos} />
                <Space style={{ marginTop: 12 }}>
                  <Button
                    type="primary"
                    loading={submitting}
                    disabled={photos.length === 0}
                    onClick={() => runAction("overdue/notice", {}, "催告已发送")}
                  >
                    发送催告
                  </Button>
                </Space>
              </Card>
            ) : null}

            {canFull && status === "notice" ? (
              <Card size="small" title="催告状态">
                <Space direction="vertical">
                  <Text>履行期至：{dateText(detail.noticeDeadline)}</Text>
                  {detail.noticeContent ? (
                    <Text type="secondary">{detail.noticeContent}</Text>
                  ) : null}
                  <Popconfirm
                    title="催告满 60 日仍未取货？确认转入待处置"
                    onConfirm={() =>
                      runAction(
                        "overdue/pending-disposal",
                        {},
                        "已转入待处置"
                      )
                    }
                  >
                    <Button>{submitting ? "处理中" : "转入待处置"}</Button>
                  </Popconfirm>
                </Space>
              </Card>
            ) : null}

            {canFull && status === "pending_disposal" ? (
              <Card size="small" title="处置登记">
                <Form
                  layout="vertical"
                  onFinish={(values) =>
                    runAction(
                      "overdue/dispose",
                      {
                        method: values.method,
                        amount: yuanToCents(values.amountYuan),
                        approver: values.approver,
                        remark: values.remark,
                      },
                      "处置登记完成"
                    )
                  }
                >
                  <Form.Item
                    name="method"
                    label="处置方式"
                    rules={[{ required: true, message: "请选择方式" }]}
                  >
                    <Select
                      style={{ width: 200 }}
                      options={Object.entries(DISPOSAL_METHOD_TEXT).map(
                        ([value, label]) => ({ value, label })
                      )}
                    />
                  </Form.Item>
                  <Form.Item
                    name="amountYuan"
                    label="处置所得"
                    rules={[{ required: true, message: "请输入金额" }]}
                  >
                    <InputNumber min={0} precision={2} suffix="元" />
                  </Form.Item>
                  <Form.Item
                    name="approver"
                    label="审批人"
                    rules={[{ required: true, message: "请填写审批人" }]}
                  >
                    <Input style={{ width: 260 }} />
                  </Form.Item>
                  <Form.Item name="remark" label="备注">
                    <Input.TextArea rows={2} />
                  </Form.Item>
                  <PhotoUploader onChange={setPhotos} />
                  <Button
                    htmlType="submit"
                    type="primary"
                    style={{ marginTop: 12 }}
                    loading={submitting}
                    disabled={photos.length === 0}
                  >
                    提交处置
                  </Button>
                </Form>
              </Card>
            ) : null}

            {status === "disposed" && detail.settlement ? (
              <Card size="small" title="处置结算">
                <Descriptions size="small" column={2}>
                  <Descriptions.Item label="处置方式">
                    {DISPOSAL_METHOD_TEXT[detail.disposal?.method] || "-"}
                  </Descriptions.Item>
                  <Descriptions.Item label="处置所得">
                    {money(detail.settlement.disposalAmount)}
                  </Descriptions.Item>
                  <Descriptions.Item label="抵扣逾期费">
                    {money(detail.settlement.offsetOverdue)}
                  </Descriptions.Item>
                  <Descriptions.Item label="抵扣保管费">
                    {money(detail.settlement.offsetStorage)}
                  </Descriptions.Item>
                  <Descriptions.Item label="挂账余款">
                    {money(detail.settlement.holdAmount)}
                  </Descriptions.Item>
                  <Descriptions.Item label="挂账保留至">
                    {dateText(detail.settlement.holdUntil)}
                  </Descriptions.Item>
                </Descriptions>
              </Card>
            ) : null}
          </Space>
        ) : null}
      </Drawer>
    </Space>
  );
};

export default OverduePage;
