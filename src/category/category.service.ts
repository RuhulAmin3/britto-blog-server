import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CategoryRepository } from './category.repository';
import defaultSlugify from 'slugify';

@Injectable()
export class CategoryService {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  async createCategory(createCategoryDto: CreateCategoryDto) {
    const slug = defaultSlugify(createCategoryDto.name, { lower: true });

    // Check if category with same name exists
    const isCategoryExist = await this.categoryRepository.findByName(
      createCategoryDto.name,
    );

    if (isCategoryExist) {
      throw new BadRequestException('Category already exists with this name');
    }

    // Check if category with same slug exists
    const isSlugExist = await this.categoryRepository.findBySlug(slug);
    if (isSlugExist) {
      throw new BadRequestException('Category slug already exists');
    }

    const categoryData = {
      ...createCategoryDto,
      slug,
    };
    return await this.categoryRepository.create(categoryData as any);
  }

  async findAllCategories() {
    return await this.categoryRepository.findAll();
  }

  async findOneCategory(id: string) {
    const category = await this.categoryRepository.findOneById(id);
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    return category;
  }

  async updateCategory(id: string, updateCategoryDto: UpdateCategoryDto) {
    const category = await this.findOneCategory(id);

    const updatedSlug = defaultSlugify(
      updateCategoryDto.name || category.name,
      { lower: true },
    );

    const isSlugExist = await this.categoryRepository.findBySlug(updatedSlug);

    if (isSlugExist) {
      throw new BadRequestException('Category slug already exists');
    }

    const categoryData = {
      ...updateCategoryDto,
      slug: updatedSlug,
    };

    return await this.categoryRepository.update(category, categoryData);
  }

  async removeCategory(id: string) {
    const category = await this.findOneCategory(id);
    return await this.categoryRepository.remove(category);
  }
}
