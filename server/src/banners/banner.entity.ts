import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

// Maps to the Banners table in database/schema.sql
@Entity('Banners')
export class Banner {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'nvarchar', length: 150 })
  title: string;

  // Optional English texts, used when the site is shown in English
  @Column({ type: 'nvarchar', length: 150, nullable: true })
  titleEn: string | null;

  @Column({ type: 'nvarchar', length: 300, nullable: true })
  subtitle: string | null;

  @Column({ type: 'nvarchar', length: 300, nullable: true })
  subtitleEn: string | null;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  buttonText: string | null;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  buttonTextEn: string | null;

  @Column({ type: 'nvarchar', length: 500 })
  imageUrl: string;

  // Where a click on the banner goes, e.g. /san-pham?category=laptop
  @Column({ type: 'nvarchar', length: 500, nullable: true })
  linkUrl: string | null;

  // false: the image already contains the text, so the page draws none on top
  @Column({ type: 'bit', default: true })
  showText: boolean;

  @Column({ type: 'int', default: 0 })
  sortOrder: number;

  @Column({ type: 'bit', default: true })
  isActive: boolean;

  // Show only from / until this moment (UTC). null = no limit
  @Column({ type: 'datetime2', nullable: true })
  startsAt: Date | null;

  @Column({ type: 'datetime2', nullable: true })
  endsAt: Date | null;

  @CreateDateColumn({ type: 'datetime2' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime2' })
  updatedAt: Date;
}
