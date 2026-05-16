import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { CreateCategoryDto, CreateIngredientDto, CreateRecipeDto } from './dto/inventory.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('inventory')
@UseGuards(JwtAuthGuard)
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get('categories')
  async findCategories(@Request() req) {
    return this.inventoryService.findCategories(req.user.outlet_id);
  }

  @Post('categories')
  async createCategory(@Body() createCategoryDto: CreateCategoryDto, @Request() req) {
    return this.inventoryService.createCategory(req.user.outlet_id, createCategoryDto);
  }

  @Get('units')
  async findUnits() {
    return this.inventoryService.findUnits();
  }

  @Get('ingredients')
  async findIngredients(@Request() req) {
    return this.inventoryService.findIngredients(req.user.outlet_id);
  }

  @Post('ingredients')
  async createIngredient(@Body() createIngredientDto: CreateIngredientDto, @Request() req) {
    return this.inventoryService.createIngredient(req.user.outlet_id, createIngredientDto);
  }

  @Post('recipes')
  async createRecipe(@Body() createRecipeDto: CreateRecipeDto) {
    return this.inventoryService.createRecipe(createRecipeDto);
  }
}
