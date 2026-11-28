import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ShopifyCheckoutService } from './shopify-checkout.service';
import { Get, Param } from '@nestjs/common';
import { ShopifyCatalogService } from './shopify-catalog.service';

@Controller('shopify')
export class ShopifyController {
  constructor(private readonly checkout: ShopifyCheckoutService, private readonly catalog: ShopifyCatalogService) {}

  @Get('jewelry')
  async jewelryProducts() {
    return { data: await this.catalog.loadJewelryProducts() };
  }

  @Get('jewelry/:id')
  jewelryAvailability(@Param('id') id: string) {
    return this.checkout.jewelryAvailability(id);
  }

  @Post('checkout')
  @HttpCode(HttpStatus.OK)
  async createCheckout(@Body() body: { items?: unknown }) {
    return this.checkout.createCheckout(body?.items);
  }
}
