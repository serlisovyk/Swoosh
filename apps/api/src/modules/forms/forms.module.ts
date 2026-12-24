import { Module } from '@nestjs/common'
import { ContactRequestsModule } from '@/modules/forms/contact-requests'
import { IndividualOrdersModule } from '@/modules/forms/individual-orders'
import { NewsletterModule } from '@/modules/forms/newsletter'

@Module({
  imports: [ContactRequestsModule, IndividualOrdersModule, NewsletterModule],
})
export class FormsModule {}
