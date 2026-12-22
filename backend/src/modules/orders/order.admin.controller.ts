import { Request, Response } from 'express';
import * as orderAdminService from './order.admin.service';
import { receiveReturn as receiveReturnService } from './returns.service';
import { parseOrThrow } from '../../utils/parse';
import { objectId } from '../../utils/validation';
import { listOrdersQuerySchema } from './order.admin.validation';

export async function listOrders(req: Request, res: Response) {
  const query = parseOrThrow(listOrdersQuerySchema, req.query);
  const result = await orderAdminService.listOrders(query);
  res.json({ success: true, data: result.items, pagination: result.pagination });
}

export async function getOrder(req: Request, res: Response) {
  const orderId = parseOrThrow(objectId, req.params.id);
  const order = await orderAdminService.getOrder(orderId);
  res.json({ success: true, data: order });
}

export async function updateStatus(req: Request, res: Response) {
  const orderId = parseOrThrow(objectId, req.params.id);
  const order = await orderAdminService.updateOrderStatus(orderId, req.body);
  res.json({ success: true, data: order });
}

export async function cancelOrder(req: Request, res: Response) {
  const orderId = parseOrThrow(objectId, req.params.id);
  const order = await orderAdminService.cancelOrder(orderId, req.body, req.user!.userId);
  res.json({ success: true, data: order });
}

export async function refundOrder(req: Request, res: Response) {
  const orderId = parseOrThrow(objectId, req.params.id);
  const order = await orderAdminService.refundOrder(orderId);
  res.json({ success: true, data: order });
}

export async function receiveReturn(req: Request, res: Response) {
  const orderId = parseOrThrow(objectId, req.params.id);
  const order = await receiveReturnService(orderId, req.body.restock, req.user!.userId);
  res.json({ success: true, data: order });
}